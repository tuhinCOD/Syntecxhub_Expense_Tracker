import { lazy, type ReactNode, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AuthLayout from "../layouts/AuthLayout";
import DashboardLayoutView from "../layouts/dashlayout/DashboardLayoutView";
import { useAuthStore } from "../stores/auth";

const LoginView = lazy(() => import("../views/authentication/LoginView"));
const SignupView = lazy(() => import("../views/authentication/SignupView"));
const ForgetView = lazy(() => import("../views/authentication/ForgetView"));
const ForgetOtp = lazy(() => import("../views/authentication/ForgetOtp"));
const ForgetPassView = lazy(
	() => import("../views/authentication/ForgetPassView"),
);
const VerificationView = lazy(
	() => import("../views/authentication/VerificationView"),
);
const ResetPassView = lazy(
	() => import("../views/authentication/ResetPassView"),
);
const DashboardView = lazy(() => import("../views/dashboard/DashboardView"));
const IncomeView = lazy(() => import("../views/income"));
const ExpenseView = lazy(() => import("../views/expense"));
const NotFoundView = lazy(() => import("../views/404-page/NotFoundView"));

function RequireAuth({ children }: { children: ReactNode }) {
	const auth = useAuthStore();

	useEffect(() => {
		if (!auth.initialized) void auth.bootstrap();
	}, [auth.initialized, auth.bootstrap]);

	if (!auth.initialized) return null;

	if (!auth.isAuthenticated) {
		return <Navigate to="/login" replace />;
	}

	return children;
}

export function AppRoutes() {
	return (
		<BrowserRouter basename={import.meta.env.BASE_URL}>
			<Suspense fallback={null}>
				<Routes>
					<Route element={<AuthLayout />}>
						<Route index element={<Navigate to="/login" replace />} />
						<Route path="login" element={<LoginView />} />
						<Route
							path="resetpass"
							element={
								<RequireAuth>
									<ResetPassView />
								</RequireAuth>
							}
						/>
						<Route path="forget" element={<ForgetView />} />
						<Route path="forgetotp" element={<ForgetOtp />} />
						<Route path="signup" element={<SignupView />} />
						<Route path="reset-password" element={<ForgetPassView />} />
						<Route path="verification" element={<VerificationView />} />
					</Route>
					<Route
						element={
							<RequireAuth>
								<DashboardLayoutView />
							</RequireAuth>
						}
					>
						<Route path="dashboard" element={<DashboardView />} />
						<Route path="income" element={<IncomeView />} />
						<Route path="expense" element={<ExpenseView />} />
					</Route>
					<Route path="*" element={<NotFoundView />} />
				</Routes>
			</Suspense>
		</BrowserRouter>
	);
}
