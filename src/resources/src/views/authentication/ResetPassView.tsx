import { type FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";

import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function ResetPassView() {
	const auth = useAuthStore();
	const navigate = useNavigate();
	const [currentPassword, setCurrentPassword] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});

	const handleReset = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setErrors({});

		try {
			const result = await auth.resetPassword({
				current_password: currentPassword,
				password: newPassword,
				password_confirmation: newPasswordConfirmation,
			});

			setMessage(result);

			if (result) {
				navigate({ pathname: "/login" });
			}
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
						Password Reset Form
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
									<form id="resetForm" onSubmit={handleReset}>
										<div className="form-group row">
											<label
												htmlFor="current_password"
												className="col-md-4 col-form-label text-md-right"
											>
												Old Password
											</label>
											<div className="col-md-6">
												<input
													type="password"
													id="current_password"
													className="form-control"
													name="current_password"
													placeholder="Current Password"
													value={currentPassword}
													onChange={(event) =>
														setCurrentPassword(event.target.value)
													}
												/>
												<small className="text-danger">
													{errors.current_password?.[0]}
												</small>
											</div>

											<label
												htmlFor="new_password"
												className="col-md-4 col-form-label text-md-right mt-4"
											>
												New Password
											</label>
											<div className="col-md-6">
												<input
													type="password"
													id="new_password"
													className="form-control mt-4"
													name="new_password"
													placeholder="New Password"
													value={newPassword}
													onChange={(event) =>
														setNewPassword(event.target.value)
													}
												/>
												<small className="text-danger">
													{errors.password?.[0]}
												</small>
											</div>

											<label
												htmlFor="pass"
												className="col-md-4 col-form-label text-md-right mt-4"
											>
												Re-type Password
											</label>
											<div className="col-md-6">
												<input
													type="password"
													id="pass"
													name="new_password_confirmation"
													className="form-control mt-4"
													placeholder="Confirm Password"
													value={newPasswordConfirmation}
													onChange={(event) =>
														setNewPasswordConfirmation(event.target.value)
													}
												/>
												<small className="text-danger">
													{errors.password_confirmation?.[0]}
												</small>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-2">
											<button
												type="submit"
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
