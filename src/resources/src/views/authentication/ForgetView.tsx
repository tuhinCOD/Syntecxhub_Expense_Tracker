import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function ForgetView() {
	const auth = useAuthStore();
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});

	const submitForm = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setErrors({});
		try {
			await auth.forgotPassword({ email });
			navigate({
				pathname: "/forgetotp",
				search: `?email=${encodeURIComponent(email)}`,
			});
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
						User Password Recover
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
								<div className="card-header">Password Recover</div>
								<div className="card-body">
									<form id="forgetForm" onSubmit={submitForm}>
										<div className="form-group row">
											<label
												htmlFor="email_address"
												className="col-md-4 col-form-label text-md-right"
											>
												E-Mail Address
											</label>
											<div className="col-md-6">
												<input
													type="text"
													id="email_address"
													className="form-control"
													name="email"
													required
													value={email}
													onChange={(event) => setEmail(event.target.value)}
												/>
												<small className="error text-danger">
													{errors.email?.[0]}
												</small>
												<p className="mt-2">
													I have an account{" "}
													<Link to="/login">
														<b>click here</b>
													</Link>
												</p>
											</div>
										</div>

										<div className="col-md-6 offset-md-4">
											<button
												type="submit"
												className="btn btn-primary"
												disabled={auth.processing}
											>
												{auth.processing ? "Processing..." : "Recover"}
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
