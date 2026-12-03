import { type FormEvent, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function VerificationView() {
	const auth = useAuthStore();
	const location = useLocation();
	const navigate = useNavigate();
	const [otp, setOtp] = useState("");
	const [email] = useState(
		new URLSearchParams(location.search).get("email") || "",
	);
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});
	const otpRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		otpRef.current?.focus();
	}, []);

	const submitForm = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setErrors({});
		try {
			setMessage(
				await auth.verifyEmail({
					email,
					token: otp,
				}),
			);
			navigate("/login");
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
						Verification Account
					</a>
					<button
						className="navbar-toggler"
						type="button"
						data-toggle="collapse"
						data-target="#navbarSupportedContent"
						aria-controls="navbarSupportedContent"
						aria-expanded="false"
						aria-label="Toggle navigation"
					>
						<span className="navbar-toggler-icon" />
					</button>
				</div>
			</nav>
			<main className="login-form">
				<div className="cotainer">
					<div className="row justify-content-center">
						<div className="col-md-8">
							<div className="card">
								<div className="card-header">Verification Account</div>
								<div className="card-body">
									<form id="varifyForm" onSubmit={submitForm}>
										<div className="form-group row">
											<input
												type="hidden"
												name="email"
												value={email}
												readOnly
											/>
											<label
												htmlFor="otp"
												className="col-md-4 col-form-label text-md-right"
											>
												OTP Code
											</label>
											<div className="col-md-6">
												<input
													type="text"
													id="otp"
													className="form-control"
													name="otp"
													required
													ref={otpRef}
													value={otp}
													onChange={(event) => setOtp(event.target.value)}
												/>
												<small className="text-danger">
													{errors.token?.[0]}
												</small>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-3">
											<button
												className="btn btn-primary"
												type="submit"
												name="verify"
												disabled={auth.processing}
											>
												{auth.processing ? "Verifying..." : "Verify"}
											</button>
										</div>
										<div
											id="ajaxError"
											style={{
												color: "red",
												marginTop: "10px",
											}}
										>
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
