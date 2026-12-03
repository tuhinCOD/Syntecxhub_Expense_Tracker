import { Outlet } from "react-router-dom";

import Layout from "./DashboardLayout";

export default function DashboardLayoutView() {
	return (
		<Layout>
			<Outlet />
		</Layout>
	);
}
