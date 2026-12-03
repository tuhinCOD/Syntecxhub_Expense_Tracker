import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../../assets/custom/project1.css";
import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function SignupView() {
	const auth = useAuthStore();
	const navigate = useNavigate();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [passwordConfirmation, setPasswordConfirmation] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [showPasswordConfirmation, setShowPasswordConfirmation] =
		useState(false);
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setErrors({});
		try {
			setMessage(
				await auth.register({
					name,
					email,
					password,
					password_confirmation: passwordConfirmation,
				}),
			);
			setTimeout(() => {
				navigate({
					pathname: "/verification",
					search: `?email=${encodeURIComponent(email)}`,
				});
			}, 1500);
		} catch (error) {
			const authError = getAuthError(error);
			setMessage(authError.message);
			setErrors(authError.errors);
		}
	};

	return (
		<div className="container-box">
			<div className="form-box">
				<h1 id="title">Sign Up</h1>

				<form onSubmit={submit}>
					<div id="input-group">
						<div className="input-field">
							<i className="bi bi-person-fill" />
							<input
								type="text"
								placeholder="Name"
								name="name"
								value={name}
								onChange={(event) => setName(event.target.value)}
							/>
							<div className="error">{errors.name?.[0]}</div>
						</div>

						<div className="input-field">
							<i className="bi bi-envelope-fill" />
							<input
								type="email"
								placeholder="Email"
								name="email"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
							/>
							<div className="error">{errors.email?.[0]}</div>
						</div>

						<div className="input-field password-field">
							<i className="bi bi-lock-fill" />
							<input
								type={showPassword ? "text" : "password"}
								placeholder="Password"
								name="password"
								value={password}
								onChange={(event) => setPassword(event.target.value)}
							/>
							<button
								type="button"
								className="password-toggle"
								onClick={() => setShowPassword((prev) => !prev)}
								aria-label={showPassword ? "Hide password" : "Show password"}
								aria-pressed={showPassword}
								tabIndex={-1}
							>
								<i
									className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}
								/>
							</button>
							<div className="error">{errors.password?.[0]}</div>
						</div>

						<div className="input-field password-field">
							<i className="bi bi-lock-fill" />
							<input
								type={showPasswordConfirmation ? "text" : "password"}
								placeholder="Confirm Password"
								name="password_confirmation"
								value={passwordConfirmation}
								onChange={(event) =>
									setPasswordConfirmation(event.target.value)
								}
							/>
							<button
								type="button"
								className="password-toggle"
								onClick={() => setShowPasswordConfirmation((prev) => !prev)}
								aria-label={
									showPasswordConfirmation
										? "Hide password confirmation"
										: "Show password confirmation"
								}
								aria-pressed={showPasswordConfirmation}
								tabIndex={-1}
							>
								<i
									className={`bi ${
										showPasswordConfirmation ? "bi-eye-slash" : "bi-eye"
									}`}
								/>
							</button>
							<div className="error">{errors.password_confirmation?.[0]}</div>
						</div>

						<p className="pt-3">
							Already have an account? <Link to="/login">Click Here!</Link>
						</p>
					</div>

					<div className="btn-field">
						<button type="submit" disabled={auth.processing}>
							Sign Up
						</button>
					</div>

					<div
						id="ajaxError"
						className="pt-3"
						style={{
							color: message ? "red" : "",
							textAlign: "center",
							marginTop: "10px",
						}}
					>
						{auth.processing ? "Processing..." : message}
					</div>
				</form>
			</div>
		</div>
	);
}
