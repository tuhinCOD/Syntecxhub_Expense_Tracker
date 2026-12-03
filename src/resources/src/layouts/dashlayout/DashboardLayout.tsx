import { type ReactNode, useEffect } from "react";

import "../../assets/custom/style.scss";
import Footer from "./DashboardFooter";
import Header from "./DashboardHeader";
import Sidebar from "./DashboardSidebar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
	useEffect(() => {
		void import("../../assets/custom/custom.js");
	}, []);

	return (
		<div className="content-block d-flex" data-name="layout">
			<Sidebar />
			<div className="mainbody">
				<Header />
				<div className="content">{children}</div>
				<Footer />
			</div>
		</div>
	);
}
