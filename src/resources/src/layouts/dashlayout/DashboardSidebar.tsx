import { Link, useLocation, useNavigate } from "react-router-dom";

import { useAuthStore } from "../../stores/auth";

export default function DashboardSidebar() {
	const auth = useAuthStore();
	const navigate = useNavigate();
	const { pathname } = useLocation();

	const handleLogout = async () => {
		await auth.logout();
		navigate("/login");
	};

	return (
		<div className="sidebar bg-light">
			<div className="topbar text-center border-bottom border-primary bg-light">
				<div className="logo-lg">
					<a href="#top" className="nav-link text-dark fs-6 px-3 py-2">
						<h5 className="m-0">
							<b>E</b>xpense <b>T</b>racker
						</h5>
					</a>
				</div>
				<div className="logo-sm">
					<a href="#top" className="nav-link text-dark fs-6 px-auto py-2">
						<h5 className="m-0">
							<b>ET</b>
						</h5>
					</a>
				</div>
			</div>
			<div className="accordion" id="accordion">
				<ul className="list-unstyled">
					<li className={pathname === "/dashboard" ? "active" : ""}>
						<Link
							to="/dashboard"
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-dark"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-columns-gap"></i>
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Dashboard</span>
								</div>
							</div>
						</Link>
					</li>
					<li className={pathname === "/income" ? "active" : ""}>
						<Link
							to="/income"
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-dark"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-wallet" />
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Income</span>
								</div>
							</div>
						</Link>
					</li>
					<li className={pathname === "/expense" ? "active" : ""}>
						<Link
							to="/expense"
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-dark"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-receipt" />
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Expense</span>
								</div>
							</div>
						</Link>
					</li>
					<li>
						<button
							type="button"
							onClick={() => {
								void handleLogout();
							}}
							className="nav-link d-flex align-items-center ps-0 py-0 pe-md-0 collapsed text-dark border-0 bg-transparent w-100 text-start"
						>
							<div className="sidemenu-icon">
								<i className="bi bi-box-arrow-right" />
							</div>
							<div className="position-relative d-flex align-items-center flex-grow-1">
								<div className="plus text-capitalize position-absolute">
									<span>Logout</span>
								</div>
							</div>
						</button>
					</li>
				</ul>
			</div>
		</div>
	);
}
