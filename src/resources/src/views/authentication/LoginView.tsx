import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import "../../assets/custom/project1.css";
import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function LoginView() {
	const auth = useAuthStore();
	const navigate = useNavigate();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [message, setMessage] = useState("");
	const [errors, setErrors] = useState<FieldErrors>({});

	const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setMessage("");
		setErrors({});
		try {
			setMessage(
				await auth.login({
					email,
					password,
				}),
			);
			setTimeout(() => {
				navigate("/dashboard");
			}, 1200);
		} catch (error) {
			const authError = getAuthError(error);
			setMessage(authError.message);
			setErrors(authError.errors);
		}
	};

	return (
		<div className="container-box">
			<div className="form-box">
				<h1 id="title">Log In</h1>
				<form id="loginForm" onSubmit={handleLogin}>
					<div id="input-group">
						<div className="input-field">
							<i className="bi bi-envelope-fill" />
							<input
								name="email"
								type="text"
								placeholder="Email"
								value={email}
								onChange={(event) => setEmail(event.target.value)}
							/>
							<div className="error">{errors.email?.[0]}</div>
						</div>
						<div className="input-field password-field">
							<i className="bi bi-lock-fill" />
							<input
								name="password"
								type={showPassword ? "text" : "password"}
								placeholder="password"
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
						<p>
							<Link to="/forget">Forget Password?</Link>
						</p>
						<p>
							Create a new account <Link to="/signup">Click Here!</Link>
						</p>
					</div>
					<div className="btn-field">
						<button id="loginBtn" type="submit" disabled={auth.processing}>
							{auth.processing ? "Processing..." : "Login"}
						</button>
					</div>
					<div
						id="ajaxError"
						style={{
							color: "red",
							textAlign: "center",
							marginTop: "10px",
						}}
					>
						{message}
					</div>
				</form>
			</div>
		</div>
	);
}
