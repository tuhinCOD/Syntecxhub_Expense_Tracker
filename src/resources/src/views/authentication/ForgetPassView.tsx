import { type FormEvent, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function ForgetPassView() {
	const auth = useAuthStore();
	const navigate = useNavigate();
	const location = useLocation();
	const query = new URLSearchParams(location.search);
	const [email] = useState(query.get("email") || "");
	const [password, setPassword] = useState("");
	const [passwordConfirmation, setPasswordConfirmation] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});
	const passwordRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		passwordRef.current?.focus();
	}, []);

	const submitForm = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setErrors({});
		try {
			setMessage(
				await auth.resetPasswordByToken({
					email,
					token: query.get("token") || "",
					password,
					password_confirmation: passwordConfirmation,
				}),
			);

			setTimeout(() => {
				navigate({ pathname: "/login" });
			}, 1500);
		} catch (error) {
			const authError = getAuthError(error);
			setMessage(authError.message);
			setErrors(authError.errors);
		}
	};

	return (
		<>
			<nav className="navbar navbar-expand-lg navbar-light navbar-laravel">
				<div className="container">
					<a className="navbar-brand" href="#top">
						Password Forget Form
					</a>
				</div>
			</nav>

			<main className="login-form">
				<div className="container">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Reset Your Password</div>
								<div className="card-body">
									<form id="newForgetForm" onSubmit={submitForm}>
										<div className="form-group row">
											<input
												type="hidden"
												name="email"
												value={email}
												readOnly
											/>
											<label
												htmlFor="password"
												className="col-md-4 col-form-label text-md-right"
											>
												New Password
											</label>
											<div className="col-md-6">
												<input
													type="password"
													id="password"
													className="form-control"
													name="password"
													placeholder="New Password"
													required
													ref={passwordRef}
													value={password}
													onChange={(event) => setPassword(event.target.value)}
												/>
												<small className="text-danger">
													{errors.password?.[0]}
												</small>
											</div>

											<label
												htmlFor="password_confirmation"
												className="col-md-4 col-form-label text-md-right mt-3"
											>
												Re-type Password
											</label>
											<div className="col-md-6">
												<input
													type="password"
													id="password_confirmation"
													className="form-control mt-3"
													name="password_confirmation"
													placeholder="Confirm Password"
													required
													value={passwordConfirmation}
													onChange={(event) =>
														setPasswordConfirmation(event.target.value)
													}
												/>
												<small className="text-danger">
													{errors.password_confirmation?.[0]}
												</small>
											</div>
										</div>

										<div className="col-md-6 offset-md-4 mt-3">
											<button
												type="submit"
												id="resetBtn"
												className="btn btn-primary"
												disabled={auth.processing}
											>
												{auth.processing ? "Processing..." : "Reset"}
											</button>
										</div>
										<div id="ajaxError" className="mt-2 text-danger">
											{message}
										</div>
									</form>
								</div>
							</div>
						</div>
					</div>
				</div>
			</main>
		</>
	);
}
