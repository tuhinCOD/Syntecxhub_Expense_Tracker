import { type FormEvent, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";

import { getAuthError, useAuthStore } from "@/stores/auth";

export default function ForgetOtp() {
	const auth = useAuthStore();
	const location = useLocation();
	const queryEmail = new URLSearchParams(location.search).get("email") || "";
	const [otp, setOtp] = useState("");
	const [email] = useState(queryEmail);
	const [message, setMessage] = useState("");
	const [resetUrl, setResetUrl] = useState("");
	const [submitting] = useState(false);
	const otpRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		otpRef.current?.focus();
	}, []);

	const submitForm = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setResetUrl("");
		try {
			if (!otp) {
				setMessage("Please enter the code");
				return;
			}
			const result = await auth.verifyResetOtp({
				email,
				token: otp,
			});

			setMessage(result.message);
			setResetUrl(result.resetUrl);
		} catch (error) {
			setMessage(getAuthError(error).message);
		}
	};

	return (
		<>
			<nav className="navbar navbar-expand-lg navbar-light navbar-laravel">
				<div className="container">
					<a className="navbar-brand" href="#top">
						Reset Password Verification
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
								<div className="card-header">Reset Password Verification</div>
								<div className="card-body">
									<form id="forgetOtpForm" onSubmit={submitForm}>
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
													placeholder="Enter OTP"
													required
													ref={otpRef}
													value={otp}
													onChange={(event) => setOtp(event.target.value)}
												/>
											</div>
										</div>
										<div className="col-md-6 offset-md-4 mt-3">
											<button
												className="btn btn-primary"
												type="submit"
												name="verify"
												disabled={submitting}
											>
												{submitting ? "Verifying..." : "Verify"}
											</button>
										</div>
										<div
											id="ajaxError"
											style={{
												color: "green",
												marginTop: "10px",
											}}
										>
											{message}
										</div>
										{resetUrl && (
											<div className="mt-3">
												<p>Click the link below to reset your password:</p>
												<a href={resetUrl} className="btn btn-link">
													Reset Password
												</a>
											</div>
										)}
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
