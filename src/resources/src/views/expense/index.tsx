import "../../assets/custom/dashboard.css";

import AllExpenses from "./all-expenses";
import ExpenseOverview from "./expense-overview";

export default function App() {
	return (
		<main className="container-fluid dashboard py-4 px-4">
			<div className="row g-4">
				<div className="col-12">
					<ExpenseOverview />
				</div>

				<div className="col-12">
					<AllExpenses limit={5} />
				</div>
			</div>
		</main>
	);
}
