import { type ChangeEvent, type FormEvent, useState } from "react";
import { Link } from "react-router-dom";

import { type FieldErrors, getAuthError, useAuthStore } from "@/stores/auth";

export default function DashboardHeader() {
	const auth = useAuthStore();
	const [showProfile, setShowProfile] = useState(false);
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [imageFile, setImageFile] = useState<File | null>(null);
	const [preview, setPreview] = useState<string | null>(null);
	const [errors, setErrors] = useState<FieldErrors>({});
	const [feedback, setFeedback] = useState<string | null>(null);

	const avatar = auth.user?.image ? String(auth.user.image) : null;

	const openProfile = () => {
		setName(String(auth.user?.name ?? ""));
		setEmail(String(auth.user?.email ?? ""));
		setImageFile(null);
		setPreview(avatar);
		setErrors({});
		setFeedback(null);
		setShowProfile(true);
	};

	const closeProfile = () => {
		setShowProfile(false);
		setImageFile(null);
		setPreview(null);
		setErrors({});
		setFeedback(null);
	};

	const onImageChange = (event: ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		setImageFile(file || null);
		if (file) setPreview(URL.createObjectURL(file));
	};

	const submit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setErrors({});
		setFeedback(null);

		const payload = new FormData();
		payload.append("name", name.trim());
		payload.append("email", email.trim());
		if (imageFile) payload.append("image", imageFile);

		try {
			await auth.updateProfile(payload);
			setShowProfile(false);
		} catch (error) {
			const result = getAuthError(error);
			setErrors(result.errors);
			if (!Object.keys(result.errors).length) {
				setFeedback(result.message);
			}
		}
	};

	return (
		<header className="topbar">
			<nav className="navbar navbar-light p-0 shadow-sm border-bottom bg-light">
				<button
					type="button"
					className="btn btn-light rounded-0 shadow-none m-0 h-100"
					data-push="push"
				>
					<i className="bi bi-list pe-none" />
				</button>
				<ul className="list-inline ms-sm-auto ms-md-auto mx-md-0 m-0">
					<li className="list-inline-item dropdown m-0 header-profile">
						<a
							className="nav-link dropdown-toggle d-flex align-items-center gap-2 px-2 py-1 header-profile-trigger"
							href="#top"
							id="navbarDropdown"
							data-bs-toggle="dropdown"
							aria-haspopup="true"
							aria-expanded="false"
						>
							{avatar ? (
								<img
									src={avatar}
									alt="avatar"
									className="header-profile-avatar rounded-circle object-fit-cover"
								/>
							) : (
								<div className="header-profile-avatar header-profile-avatar--placeholder rounded-circle">
									<i className="bi bi-person-fill" />
								</div>
							)}
						</a>
						<div className="dropdown-menu dropdown-menu-end header-profile-menu py-0">
							<div className="header-profile-menu-header">
								{avatar ? (
									<img
										src={avatar}
										alt="avatar"
										className="header-profile-menu-avatar rounded-circle object-fit-cover"
									/>
								) : (
									<div className="header-profile-menu-avatar header-profile-menu-avatar--placeholder rounded-circle">
										<i className="bi bi-person-fill" />
									</div>
								)}
								<div className="header-profile-menu-meta">
									<div className="header-profile-menu-name text-truncate">
										{String(auth.user?.name ?? "Account")}
									</div>
									<div className="header-profile-menu-email text-truncate">
										{String(auth.user?.email ?? "")}
									</div>
								</div>
							</div>
							<div className="header-profile-menu-body">
								<button
									type="button"
									className="dropdown-item header-profile-item"
									onClick={openProfile}
								>
									<div className="header-profile-item-icon">
										<i className="bi bi-person" />
									</div>
									<div className="header-profile-item-label">Profile</div>
								</button>
								<Link
									className="dropdown-item header-profile-item"
									to="/resetpass"
								>
									<div className="header-profile-item-icon">
										<i className="bi bi-shield-lock" />
									</div>
									<div className="header-profile-item-label">
										Reset Password
									</div>
								</Link>
							</div>
						</div>
					</li>
				</ul>
			</nav>

			{showProfile && (
				<div className="modal fade show d-block" tabIndex={-1} role="dialog">
					<div className="modal-dialog modal-dialog-centered" role="document">
						<div className="modal-content border-0 shadow">
							<div className="modal-header bg-light text-dark">
								<h5 className="modal-title m-0">My Profile</h5>
								<button
									type="button"
									className="btn-close btn-close-dark shadow-none"
									onClick={closeProfile}
								/>
							</div>
							<form onSubmit={submit}>
								<div className="modal-body">
									{feedback && (
										<div className="alert alert-danger py-2 small" role="alert">
											{feedback}
										</div>
									)}
									<div className="text-center mb-3">
										{preview ? (
											<img
												src={preview}
												alt="preview"
												className="rounded-circle object-fit-cover border"
												width="96"
												height="96"
											/>
										) : (
											<div
												className="bg-secondary-subtle rounded-circle border d-flex align-items-center justify-content-center mx-auto"
												style={{ width: "96px", height: "96px" }}
											>
												<i className="bi bi-person text-secondary fs-1" />
											</div>
										)}
										<input
											id="profileImage"
											type="file"
											accept="image/jpeg,image/png,image/webp,image/gif"
											className="form-control form-control-sm mt-2 mx-auto shadow-none"
											style={{ maxWidth: "260px" }}
											onChange={onImageChange}
										/>
										<div className="error text-danger small">
											{errors.image?.[0] || ""}
										</div>
									</div>

									<div className="row g-3">
										<div className="col-12">
											<label htmlFor="profileName" className="form-label">
												Full Name
											</label>
											<input
												id="profileName"
												type="text"
												className="form-control shadow-none"
												placeholder="Your name"
												value={name}
												onChange={(event) => setName(event.target.value)}
											/>
											<div className="error text-danger small">
												{errors.name?.[0] || ""}
											</div>
										</div>
										<div className="col-12">
											<label htmlFor="profileEmail" className="form-label">
												Email
											</label>
											<input
												id="profileEmail"
												type="email"
												className="form-control shadow-none"
												placeholder="you@example.com"
												value={email}
												onChange={(event) => setEmail(event.target.value)}
											/>
											<div className="error text-danger small">
												{errors.email?.[0] || ""}
											</div>
										</div>
									</div>
								</div>
								<div className="modal-footer">
									<button
										type="button"
										className="btn btn-outline-secondary shadow-none"
										onClick={closeProfile}
									>
										Cancel
									</button>
									<button
										type="submit"
										className="btn btn-primary shadow-none"
										disabled={auth.processing}
									>
										{auth.processing && (
											<span
												className="spinner-border spinner-border-sm me-1"
												role="status"
											/>
										)}
										{auth.processing ? "Saving..." : "Save Changes"}
									</button>
								</div>
							</form>
						</div>
					</div>
				</div>
			)}
			{showProfile && <div className="modal-backdrop fade show" />}
		</header>
	);
}
