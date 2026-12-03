import axios from "axios";
import { useSyncExternalStore } from "react";

import { type AuthUser, clearUser, setUser } from "../composables/useAuth";

type LoginPayload = { email: string; password: string; remember?: boolean };
type RegisterPayload = {
	name: string;
	email: string;
	password: string;
	password_confirmation: string;
};
type VerifyEmailPayload = { email: string; token: string };
type VerifyResetOtpPayload = { email: string; token: string };
type ForgotPayload = { email: string };
type ResetByTokenPayload = {
	email: string;
	token: string;
	password: string;
	password_confirmation: string;
};
type ResetPayload = {
	current_password: string;
	password: string;
	password_confirmation: string;
};

type ApiResponse<T> = { message: string; data?: T };
type AuthData = { user: AuthUser };
export type FieldErrors = Record<string, string[]>;

export function getAuthError(error: unknown): {
	message: string;
	errors: FieldErrors;
} {
	if (error instanceof Error) {
		const err = error as Error & { errors?: FieldErrors };
		return { message: err.message, errors: err.errors || {} };
	}

	return { message: "Request failed", errors: {} };
}

async function request<T>(
	method: "GET" | "POST" | "PUT",
	path: string,
	payload?: unknown,
): Promise<ApiResponse<T>> {
	try {
		const response = await axios.request<ApiResponse<T>>({
			method,
			url: `/api/auth${path}`,
			data: payload,
		});

		return response.data;
	} catch (error: unknown) {
		if (axios.isAxiosError(error)) {
			const data = error.response?.data as {
				message?: string;
				errors?: { fieldErrors?: FieldErrors };
			};
			const err = new Error(
				String(data?.message || error.message || "Request failed"),
			) as Error & {
				errors?: FieldErrors;
			};
			err.errors = data?.errors?.fieldErrors;
			throw err;
		}
		throw new Error("Request failed");
	}
}

const MAX_BOOTSTRAP_ATTEMPTS = 5;
const BOOTSTRAP_BACKOFF_MS = 500;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type AuthState = {
	user: AuthUser | null;
	isAuthenticated: boolean;
	processing: boolean;
	initialized: boolean;
};

let state: AuthState = {
	user: null,
	isAuthenticated: false,
	processing: false,
	initialized: false,
};

const listeners = new Set<() => void>();

const emit = () => {
	for (const listener of listeners) listener();
};

const setState = (patch: Partial<AuthState>) => {
	state = { ...state, ...patch };
	emit();
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const getSnapshot = () => state;

const syncUser = (value: AuthUser | null) => {
	setState({ user: value, isAuthenticated: !!value });
	if (value) setUser(value);
	else clearUser();
};

const clearSession = () => {
	syncUser(null);
	setState({ processing: false, initialized: true });
};

const bootstrap = async () => {
	if (getSnapshot().initialized) return;

	for (let attempt = 1; attempt <= MAX_BOOTSTRAP_ATTEMPTS; attempt++) {
		try {
			const response = await axios.get<ApiResponse<AuthUser>>("/api/auth/me");
			syncUser((response.data?.data || null) as AuthUser | null);
			break;
		} catch (error) {
			const backendUnreachable = axios.isAxiosError(error) && !error.response;
			if (!backendUnreachable || attempt === MAX_BOOTSTRAP_ATTEMPTS) {
				syncUser(null);
				break;
			}
			await sleep(BOOTSTRAP_BACKOFF_MS * 2 ** (attempt - 1));
		}
	}

	setState({ initialized: true });
};

const login = async (payload: LoginPayload) => {
	setState({ processing: true });
	try {
		const data = await request<AuthData>("POST", "/login", payload);
		syncUser((data?.data?.user || null) as AuthUser | null);
		setState({ initialized: true });
		return data.message || "Login successful";
	} finally {
		setState({ processing: false });
	}
};

const register = async (payload: RegisterPayload) => {
	setState({ processing: true });
	try {
		const data = await request<AuthData>("POST", "/register", payload);
		const createdUser = (data?.data?.user || null) as AuthUser | null;
		if (createdUser) {
			syncUser(createdUser);
			setState({ initialized: true });
		} else {
			syncUser(null);
		}
		return data.message || "Registration successful";
	} finally {
		setState({ processing: false });
	}
};

const verifyEmail = async (payload: VerifyEmailPayload) => {
	setState({ processing: true });
	try {
		const data = await request<unknown>("POST", "/verify-email", payload);
		return data.message || "Email verified successfully";
	} finally {
		setState({ processing: false });
	}
};

const forgotPassword = async (payload: ForgotPayload) => {
	setState({ processing: true });
	try {
		const data = await request<unknown>("POST", "/forgot-password", payload);
		return data.message || "If this email exists, an OTP has been sent";
	} finally {
		setState({ processing: false });
	}
};

const verifyResetOtp = async (payload: VerifyResetOtpPayload) => {
	setState({ processing: true });
	try {
		const data = await request<{ reset_url: string }>(
			"POST",
			"/verify-reset-otp",
			payload,
		);
		return {
			message: data.message || "OTP verified successfully",
			resetUrl: data.data?.reset_url || "",
		};
	} finally {
		setState({ processing: false });
	}
};

const resetPasswordByToken = async (payload: ResetByTokenPayload) => {
	setState({ processing: true });
	try {
		const data = await request<unknown>(
			"POST",
			"/reset-password-by-token",
			payload,
		);
		return data.message || "Password reset successfully";
	} finally {
		setState({ processing: false });
	}
};

const resetPassword = async (payload: ResetPayload) => {
	setState({ processing: true });
	try {
		const data = await request<unknown>("POST", "/reset-password", payload);
		return data.message || "Password reset successfully";
	} finally {
		setState({ processing: false });
	}
};

const logout = async () => {
	setState({ processing: true });
	try {
		await request<unknown>("POST", "/logout");
	} finally {
		syncUser(null);
		setState({ processing: false, initialized: true });
	}
};

const updateProfile = async (payload: FormData) => {
	setState({ processing: true });
	try {
		const data = await request<AuthUser>("PUT", "/profile", payload);
		if (data.data) syncUser(data.data);
		return data.message || "Profile updated successfully";
	} finally {
		setState({ processing: false });
	}
};

axios.interceptors.response.use(
	(response) => response,
	(error: unknown) => {
		if (axios.isAxiosError(error) && error.response?.status === 401) {
			const url = error.config?.url ?? "";
			const isAuthProbe =
				url.includes("/api/auth/login") || url.includes("/api/auth/me");
			if (!isAuthProbe) clearSession();
		}
		return Promise.reject(error);
	},
);

export const authStore = {
	getState: getSnapshot,
	bootstrap,
	login,
	register,
	verifyEmail,
	forgotPassword,
	verifyResetOtp,
	resetPasswordByToken,
	resetPassword,
	logout,
	updateProfile,
};

export function useAuthStore() {
	const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

	return {
		...snapshot,
		bootstrap,
		register,
		login,
		forgotPassword,
		resetPassword,
		resetPasswordByToken,
		verifyEmail,
		verifyResetOtp,
		logout,
		updateProfile,
	};
}
