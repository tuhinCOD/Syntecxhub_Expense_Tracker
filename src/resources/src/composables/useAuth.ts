import { useSyncExternalStore } from "react";

type UnknownRecord = Record<string, unknown>;

export type RoleLike = {
	id?: string | number;
	name?: string;
	title?: string;
	slug?: string;
} & UnknownRecord;

export type AuthUser = UnknownRecord & {
	id?: string | number;
	name?: string;
	role?: RoleLike | null;
	roles?: RoleLike[] | null;
	isAdmin?: boolean;
};

let user: AuthUser | null = null;
const listeners = new Set<() => void>();

const emit = () => {
	for (const listener of listeners) listener();
};

const subscribe = (listener: () => void) => {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
};

const getSnapshot = () => user;

export function setUser(nextUser: AuthUser | null) {
	if (nextUser === user) return;
	user = nextUser;
	emit();
}

export function clearUser() {
	setUser(null);
}

export function getAuthUser() {
	return getSnapshot();
}

export function useAuth() {
	const currentUser = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

	return {
		user: currentUser,
		isAuthenticated: !!currentUser,
		setUser,
		clearUser,
	};
}

export function hasRole(...wanted: string[]): boolean {
	if (!user) return false;

	const current = (user.roles ?? (user.role ? [user.role] : []))
		.map((item) =>
			(item.name || item.title || item.slug || "").toLowerCase().trim(),
		)
		.filter(Boolean);

	if (!wanted.length) return current.length > 0;

	const expected = wanted
		.map((item) => item.toLowerCase().trim())
		.filter(Boolean);
	return current.some((item) => expected.includes(item));
}
