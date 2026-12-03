import "../../assets/custom/dashboard.css";

import IncomeOverview from "./income-overview";
import IncomeSources from "./income-sources";

export default function App() {
	return (
		<main className="container-fluid dashboard py-4 px-4">
			<div className="row g-4">
				<div className="col-12">
					<IncomeOverview />
				</div>

				<div className="col-12">
					<IncomeSources limit={5} />
				</div>
			</div>
		</main>
	);
}
