import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Pie,
	PieChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

import "../../assets/custom/dashboard.css";
import {
	type DashboardChartPoint,
	type DashboardSummary,
	type DashboardTransaction,
	fetchDashboardSummary,
	fetchExpensesChart,
	fetchPeriodExpenses,
	fetchPeriodIncome,
	fetchRecentTransactions,
	type PeriodIncome,
	type PeriodItem,
} from "../../stores/dashboard";

const currency = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
});

function formatDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	const day = date.getDate();
	const suffix =
		day % 10 === 1 && day !== 11
			? "st"
			: day % 10 === 2 && day !== 12
				? "nd"
				: day % 10 === 3 && day !== 13
					? "rd"
					: "th";
	return `${day}${suffix} ${date.toLocaleString("en-US", { month: "short" })} ${date.getFullYear()}`;
}

function isBootstrapIcon(icon?: string) {
	const value = icon?.trim();
	if (!value) return false;
	return (
		value.startsWith("bi ") ||
		value.startsWith("bi-") ||
		/^[a-z0-9-]+$/i.test(value)
	);
}

function SourceIcon({
	icon,
	fallback = "bi-wallet2",
}: {
	icon?: string;
	fallback?: string;
}) {
	const value = icon?.trim();
	if (!value) return <i className={`bi ${fallback}`}></i>;
	if (isBootstrapIcon(value)) {
		if (value.startsWith("bi ")) return <i className={value}></i>;
		if (value.startsWith("bi-")) return <i className={`bi ${value}`}></i>;
		return <i className={`bi bi-${value}`}></i>;
	}
	return <span className="income-emoji-icon">{value}</span>;
}

function SummaryCard({
	title,
	amount,
	icon,
	color,
	loading,
}: {
	title: string;
	amount: number;
	icon: string;
	color: string;
	loading: boolean;
}) {
	return (
		<div className="col-12 col-md-6 col-lg-4">
			<div className="card summary-card h-100">
				<div className="card-body d-flex align-items-center gap-3">
					<div className={`summary-icon ${color}`}>
						<i className={`bi ${icon}`}></i>
					</div>
					<div>
						<p className="summary-title mb-1">{title}</p>
						<h4 className="summary-amount mb-0">
							{loading ? "—" : currency.format(amount)}
						</h4>
					</div>
				</div>
			</div>
		</div>
	);
}

function TxItem({ item }: { item: DashboardTransaction }) {
	const isIncome = item.type === "income";
	return (
		<div className="d-flex justify-content-between align-items-center gap-2 transaction-item">
			<div className="d-flex align-items-center gap-3">
				<div className="transaction-icon">
					<SourceIcon icon={item.icon} />
				</div>
				<div>
					<h6 className="transaction-title mb-1">{item.title}</h6>
					<p className="transaction-date mb-0">{formatDate(item.date)}</p>
				</div>
			</div>
			<div className={`transaction-amount ${isIncome ? "income" : "expense"}`}>
				<span>
					{isIncome ? "+" : "-"} {currency.format(item.amount)}
				</span>
				<i
					className={`bi ${isIncome ? "bi-graph-up-arrow" : "bi-graph-down-arrow"}`}
				></i>
			</div>
		</div>
	);
}

function PeriodItemRow({
	item,
	type,
}: {
	item: PeriodItem;
	type: "income" | "expense";
}) {
	const isIncome = type === "income";
	return (
		<div className="d-flex justify-content-between align-items-center gap-2 transaction-item">
			<div className="d-flex align-items-center gap-3">
				<div className="transaction-icon">
					<SourceIcon
						icon={item.icon}
						fallback={isIncome ? "bi-wallet2" : "bi-receipt"}
					/>
				</div>
				<div>
					<h6 className="transaction-title mb-1">{item.title}</h6>
					<p className="transaction-date mb-0">{formatDate(item.date)}</p>
				</div>
			</div>
			<div className={`transaction-amount ${isIncome ? "income" : "expense"}`}>
				<span>
					{isIncome ? "+" : "-"} {currency.format(item.amount)}
				</span>
				<i
					className={`bi ${isIncome ? "bi-graph-up-arrow" : "bi-graph-down-arrow"}`}
				></i>
			</div>
		</div>
	);
}

function SimpleListCard({
	title,
	action,
	items,
	loading,
	error,
	type,
	empty,
}: {
	title: string;
	action: React.ReactNode;
	items: PeriodItem[];
	loading: boolean;
	error: string;
	type: "income" | "expense";
	empty: string;
}) {
	return (
		<div className="card dashboard-card h-100">
			<div className="card-body p-4">
				<div className="d-flex justify-content-between align-items-center mb-4">
					<h5 className="section-title mb-0">{title}</h5>
					{action}
				</div>
				{loading ? (
					<div className="income-source-state">Loading…</div>
				) : error ? (
					<div className="income-source-state text-danger">{error}</div>
				) : items.length === 0 ? (
					<div className="income-source-state">{empty}</div>
				) : (
					<div className="d-flex flex-column gap-4">
						{items.map((item) => (
							<PeriodItemRow key={item.id} item={item} type={type} />
						))}
					</div>
				)}
			</div>
		</div>
	);
}

function ExpensesChart({
	data,
	loading,
	error,
}: {
	data: DashboardChartPoint[];
	loading: boolean;
	error: string;
}) {
	const amountFormat = new Intl.NumberFormat("en-US", {
		maximumFractionDigits: 0,
	});
	return (
		<div className="card dashboard-card h-100">
			<div className="card-body p-4">
				<h5 className="section-title mb-4">Last 30 Days Expenses</h5>
				<DashboardBarChart
					data={data}
					loading={loading}
					error={error}
					label="expense"
					color="#ed263d"
					format={amountFormat.format}
					empty="No expenses in last 30 days."
				/>
			</div>
		</div>
	);
}

function DashboardBarChart({
	data,
	loading,
	error,
	label,
	color,
	format,
	empty,
}: {
	data: DashboardChartPoint[];
	loading: boolean;
	error: string;
	label: string;
	color: string;
	format: (v: number) => string;
	empty: string;
}) {
	return (
		<>
			{loading ? (
				<div className="income-chart-state">Loading chart…</div>
			) : error ? (
				<div className="income-chart-state text-danger">{error}</div>
			) : data.length === 0 || data.every((d) => d.amount === 0) ? (
				<div className="income-chart-state">{empty}</div>
			) : (
				<div className="income-chart-wrapper">
					<ResponsiveContainer width="100%" height="100%">
						<BarChart
							data={data}
							margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
						>
							<CartesianGrid
								vertical={false}
								stroke="#eef0f3"
								strokeDasharray="4 4"
							/>
							<XAxis
								dataKey="label"
								axisLine={false}
								tickLine={false}
								tick={{ fill: "#858585", fontSize: 10 }}
								dy={8}
								interval={0}
							/>
							<YAxis
								axisLine={false}
								tickLine={false}
								tick={{ fill: "#858585", fontSize: 11 }}
								tickFormatter={(v) => format(Number(v))}
								width={64}
							/>
							<Tooltip
								cursor={{ fill: "rgba(237, 38, 61, 0.06)" }}
								formatter={(v) => [format(Number(v)), label]}
								contentStyle={{
									borderRadius: 12,
									border: "1px solid #eee",
									boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
									fontSize: 12,
								}}
								labelStyle={{ color: "#111", fontWeight: 600 }}
							/>
							<Bar
								dataKey="amount"
								fill={color}
								radius={[6, 6, 0, 0]}
								maxBarSize={28}
							/>
						</BarChart>
					</ResponsiveContainer>
				</div>
			)}
		</>
	);
}

const PIE_COLORS = ["#7545e8", "#ed263d", "#f45b00"];

function FinancialOverview({
	summary,
	loading,
}: {
	summary: DashboardSummary | null;
	loading: boolean;
}) {
	const totalIncome = summary?.totalIncome ?? 0;
	const totalExpense = summary?.totalExpense ?? 0;
	const totalBalance = summary?.totalBalance ?? 0;
	const data = [
		{ name: "Total Balance", value: Math.max(totalBalance, 0) },
		{ name: "Total Expenses", value: Math.max(totalExpense, 0) },
		{ name: "Total Income", value: Math.max(totalIncome, 0) },
	];
	const hasData = data.some((d) => d.value > 0);
	const chartData = hasData ? data : [{ name: "No data", value: 1 }];
	return (
		<div className="card dashboard-card h-100">
			<div className="card-body p-4">
				<h5 className="section-title mb-4">Financial Overview</h5>
				<div className="chart-wrapper" style={{ position: "relative" }}>
					<div style={{ width: 230, height: 230 }}>
						<ResponsiveContainer width="100%" height="100%">
							<PieChart>
								<Pie
									data={chartData}
									dataKey="value"
									nameKey="name"
									innerRadius={75}
									outerRadius={115}
									stroke="#fff"
									strokeWidth={3}
									paddingAngle={hasData ? 2 : 0}
								>
									{chartData.map((entry, index) => (
										<Cell
											key={entry.name}
											fill={
												hasData ? PIE_COLORS[index % PIE_COLORS.length] : "#eee"
											}
										/>
									))}
								</Pie>
								{hasData && (
									<Tooltip
										formatter={(value) => currency.format(Number(value))}
									/>
								)}
							</PieChart>
						</ResponsiveContainer>
					</div>
					<div
						className="chart-center"
						style={{
							position: "absolute",
							inset: 0,
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							pointerEvents: "none",
						}}
					>
						<p className="mb-1">Total Balance</p>
						<h3 className="mb-0">
							{loading ? "—" : currency.format(totalBalance)}
						</h3>
					</div>
				</div>
				<div className="chart-legend d-flex justify-content-center flex-wrap gap-4">
					<div className="d-flex align-items-center gap-2">
						<span className="legend-dot purple-dot"></span>
						<span>Total Balance</span>
					</div>
					<div className="d-flex align-items-center gap-2">
						<span className="legend-dot red-dot"></span>
						<span>Total Expenses</span>
					</div>
					<div className="d-flex align-items-center gap-2">
						<span className="legend-dot orange-dot"></span>
						<span>Total Income</span>
					</div>
				</div>
			</div>
		</div>
	);
}

function Income60Pie({
	income,
	loading,
}: {
	income: PeriodIncome | null;
	loading: boolean;
}) {
	const total = income?.total ?? 0;
	const items = income?.items ?? [];
	const palette = [
		"#f45b00",
		"#7545e8",
		"#079b55",
		"#ed263d",
		"#0dcaf0",
		"#6c757d",
	];
	const data = items.length
		? items.map((i) => ({ id: i.id, name: i.title, value: i.amount }))
		: [{ id: "empty", name: "No data", value: 1 }];
	const hasData = items.length > 0 && total > 0;
	return (
		<div className="card dashboard-card h-100">
			<div className="card-body p-4">
				<h5 className="section-title mb-4">Last 60 Days Income</h5>
				<div className="chart-wrapper" style={{ position: "relative" }}>
					<div style={{ width: 230, height: 230 }}>
						<ResponsiveContainer width="100%" height="100%">
							<PieChart>
								<Pie
									data={data}
									dataKey="value"
									nameKey="name"
									innerRadius={75}
									outerRadius={115}
									stroke="#fff"
									strokeWidth={3}
									paddingAngle={hasData ? 2 : 0}
								>
									{data.map((entry, index) => (
										<Cell
											key={entry.id}
											fill={hasData ? palette[index % palette.length] : "#eee"}
										/>
									))}
								</Pie>
								{hasData && (
									<Tooltip
										formatter={(value) => currency.format(Number(value))}
									/>
								)}
							</PieChart>
						</ResponsiveContainer>
					</div>
					<div
						className="chart-center"
						style={{
							position: "absolute",
							inset: 0,
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							pointerEvents: "none",
						}}
					>
						<p className="mb-1">Total Income</p>
						<h3 className="mb-0">{loading ? "—" : currency.format(total)}</h3>
					</div>
				</div>
				<div className="chart-legend d-flex justify-content-center flex-wrap gap-3">
					{(hasData ? items.slice(0, 5) : []).map((item, i) => (
						<div className="d-flex align-items-center gap-2" key={item.id}>
							<span
								className="legend-dot"
								style={{ background: palette[i % palette.length] }}
							></span>
							<span>{item.title}</span>
						</div>
					))}
				</div>
			</div>
		</div>
	);
}

export default function App() {
	const [summary, setSummary] = useState<DashboardSummary | null>(null);
	const [transactions, setTransactions] = useState<DashboardTransaction[]>([]);
	const [expenses, setExpenses] = useState<PeriodItem[]>([]);
	const [expenses30Chart, setExpenses30Chart] = useState<DashboardChartPoint[]>(
		[],
	);
	const [income60, setIncome60] = useState<PeriodIncome | null>(null);
	const [loading, setLoading] = useState(true);
	const [err, setErr] = useState("");

	useEffect(() => {
		let active = true;
		Promise.all([
			fetchDashboardSummary(),
			fetchRecentTransactions(5),
			fetchPeriodExpenses(3650, 5),
			fetchExpensesChart(30),
			fetchPeriodIncome(60, 5),
		])
			.then(([s, tx, ex, ex30Chart, inc]) => {
				if (!active) return;
				setSummary(s);
				setTransactions(tx);
				setExpenses(ex);
				setExpenses30Chart(ex30Chart);
				setIncome60(inc);
			})
			.catch((e: unknown) => {
				if (active)
					setErr(e instanceof Error ? e.message : "Failed to load dashboard");
			})
			.finally(() => {
				if (active) setLoading(false);
			});
		return () => {
			active = false;
		};
	}, []);

	return (
		<main className="container-fluid dashboard py-4 px-4">
			<div className="row g-4 mb-4">
				<SummaryCard
					title="Total Balance"
					amount={summary?.totalBalance ?? 0}
					icon="bi-credit-card"
					color="purple"
					loading={loading}
				/>
				<SummaryCard
					title="Total Income"
					amount={summary?.totalIncome ?? 0}
					icon="bi-wallet2"
					color="orange"
					loading={loading}
				/>
				<SummaryCard
					title="Total Expenses"
					amount={summary?.totalExpense ?? 0}
					icon="bi-cash-coin"
					color="red"
					loading={loading}
				/>
			</div>
			<div className="row g-4 mb-4">
				<div className="col-12 col-lg-6">
					<div className="card dashboard-card h-100">
						<div className="card-body p-4">
							<div className="d-flex justify-content-between align-items-center mb-4">
								<h5 className="section-title mb-0">Recent Transactions</h5>
								<Link
									to={
										transactions[0]?.type === "expense" ? "/expense" : "/income"
									}
									className="btn see-all-btn text-decoration-none"
								>
									See All <i className="bi bi-arrow-right ms-2"></i>
								</Link>
							</div>
							{loading ? (
								<div className="income-source-state">Loading transactions…</div>
							) : err ? (
								<div className="income-source-state text-danger">{err}</div>
							) : transactions.length === 0 ? (
								<div className="income-source-state">No transactions yet.</div>
							) : (
								<div className="d-flex flex-column gap-4">
									{transactions.map((item) => (
										<TxItem key={`${item.type}-${item.id}`} item={item} />
									))}
								</div>
							)}
						</div>
					</div>
				</div>
				<div className="col-12 col-lg-6">
					<FinancialOverview summary={summary} loading={loading} />
				</div>
			</div>
			<div className="row g-4 mb-4">
				<div className="col-12 col-lg-6">
					<SimpleListCard
						title="Expenses"
						action={
							<Link
								to="/expense"
								className="btn see-all-btn text-decoration-none"
							>
								See All <i className="bi bi-arrow-right ms-2"></i>
							</Link>
						}
						items={expenses}
						loading={loading}
						error={err}
						type="expense"
						empty="No expenses yet."
					/>
				</div>
				<div className="col-12 col-lg-6">
					<ExpensesChart data={expenses30Chart} loading={loading} error={err} />
				</div>
			</div>
			<div className="row g-4">
				<div className="col-12 col-lg-6">
					<Income60Pie income={income60} loading={loading} />
				</div>
				<div className="col-12 col-lg-6">
					<SimpleListCard
						title="Incomes"
						action={
							<Link
								to="/income"
								className="btn see-all-btn text-decoration-none"
							>
								See All <i className="bi bi-arrow-right ms-2"></i>
							</Link>
						}
						items={income60?.items ?? []}
						loading={loading}
						error={err}
						type="income"
						empty="No income in last 60 days."
					/>
				</div>
			</div>
		</main>
	);
}
