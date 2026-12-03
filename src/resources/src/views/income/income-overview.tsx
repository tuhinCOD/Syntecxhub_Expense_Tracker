import EmojiPicker, { EmojiStyle, Theme } from "emoji-picker-react";
import { type FormEvent, useCallback, useEffect, useState } from "react";
import {
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from "recharts";

import "../../assets/custom/income.css";
import {
	createIncome,
	fetchIncomeSummary,
	type IncomeSummary,
} from "../../stores/income";

const amountFormat = new Intl.NumberFormat("en-US", {
	maximumFractionDigits: 0,
});

const today = () => new Date().toISOString().slice(0, 10);
const DEFAULT_INCOME_ICON = "💰";

export default function IncomeOverview() {
	const [summary, setSummary] = useState<IncomeSummary | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [showAddIncome, setShowAddIncome] = useState(false);
	const [source, setSource] = useState("");
	const [amount, setAmount] = useState("");
	const [date, setDate] = useState(today());
	const [icon, setIcon] = useState(DEFAULT_INCOME_ICON);
	const [showIconPicker, setShowIconPicker] = useState(false);
	const [saving, setSaving] = useState(false);
	const [formError, setFormError] = useState("");

	const loadSummary = useCallback(async (active = { current: true }) => {
		try {
			const data = await fetchIncomeSummary();
			if (active.current) setSummary(data);
		} catch (err: unknown) {
			if (active.current) {
				setError(err instanceof Error ? err.message : "Failed to load income");
			}
		} finally {
			if (active.current) setLoading(false);
		}
	}, []);

	useEffect(() => {
		const active = { current: true };
		void loadSummary(active);
		const onDeleted = () => {
			void loadSummary(active);
		};
		window.addEventListener("income:deleted", onDeleted);
		return () => {
			active.current = false;
			window.removeEventListener("income:deleted", onDeleted);
		};
	}, [loadSummary]);

	const openAddIncome = () => {
		setSource("");
		setAmount("");
		setDate(today());
		setIcon(DEFAULT_INCOME_ICON);
		setShowIconPicker(false);
		setFormError("");
		setShowAddIncome(true);
	};

	const closeAddIncome = () => {
		if (saving) return;
		setShowAddIncome(false);
		setShowIconPicker(false);
		setFormError("");
	};

	const submitAddIncome = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setFormError("");

		const parsedAmount = Number(amount);
		if (!source.trim()) return setFormError("Income source is required.");
		if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
			return setFormError("Amount must be greater than 0.");
		}
		if (!date) return setFormError("Date is required.");

		setSaving(true);
		try {
			await createIncome({
				source: source.trim(),
				amount: parsedAmount,
				date,
				icon: icon.trim() || DEFAULT_INCOME_ICON,
			});
			setShowAddIncome(false);
			await loadSummary();
			window.dispatchEvent(new Event("income:created"));
		} catch (err: unknown) {
			setFormError(err instanceof Error ? err.message : "Failed to add income");
		} finally {
			setSaving(false);
		}
	};

	const chart = summary?.chart ?? [];
	const lastIndex = chart.length - 1;

	return (
		<div className="card dashboard-card income-chart-card h-100">
			<div className="card-body p-4">
				<div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-4">
					<div>
						<h5 className="section-title mb-1">Income Overview</h5>
						<p className="income-subtitle mb-0">
							Track your earnings over time and analyze your income trends.
						</p>
					</div>

					<button
						type="button"
						className="btn add-income-btn"
						onClick={openAddIncome}
					>
						<i className="bi bi-plus-lg me-2"></i>
						Add Income
					</button>
				</div>

				{loading ? (
					<div className="income-chart-state">Loading income chart…</div>
				) : error ? (
					<div className="income-chart-state text-danger">{error}</div>
				) : (
					<div className="income-chart-wrapper">
						<ResponsiveContainer width="100%" height="100%">
							<BarChart
								data={chart}
								margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
							>
								<defs>
									<linearGradient id="incomeBar" x1="0" y1="0" x2="0" y2="1">
										<stop offset="0%" stopColor="#7545e8" stopOpacity={1} />
										<stop
											offset="100%"
											stopColor="#a78bfa"
											stopOpacity={0.85}
										/>
									</linearGradient>
								</defs>

								<CartesianGrid
									vertical={false}
									stroke="#eef0f3"
									strokeDasharray="4 4"
								/>

								<XAxis
									dataKey="label"
									axisLine={false}
									tickLine={false}
									tick={{ fill: "#858585", fontSize: 12 }}
									dy={8}
								/>

								<YAxis
									axisLine={false}
									tickLine={false}
									tick={{ fill: "#858585", fontSize: 11 }}
									tickFormatter={(value) => amountFormat.format(Number(value))}
									width={64}
								/>

								<Tooltip
									cursor={{ fill: "rgba(117, 69, 232, 0.06)" }}
									formatter={(value) => [
										amountFormat.format(Number(value)),
										"Income",
									]}
									contentStyle={{
										borderRadius: 12,
										border: "1px solid #eee",
										boxShadow: "0 8px 24px rgba(0, 0, 0, 0.08)",
										fontSize: 12,
									}}
									labelStyle={{ color: "#111", fontWeight: 600 }}
								/>

								<Bar
									dataKey="amount"
									fill="url(#incomeBar)"
									radius={[8, 8, 0, 0]}
									maxBarSize={48}
								>
									{chart.map((item, index) => (
										<Cell
											key={item.date}
											fill={index === lastIndex ? "#f45b00" : "url(#incomeBar)"}
										/>
									))}
								</Bar>
							</BarChart>
						</ResponsiveContainer>
					</div>
				)}

				{showAddIncome && (
					<div className="modal fade show d-block" tabIndex={-1} role="dialog">
						<div className="modal-dialog modal-dialog-centered" role="document">
							<div className="modal-content border-0 shadow">
								<div className="modal-header bg-light text-dark">
									<h5 className="modal-title m-0">Add Income</h5>
									<button
										type="button"
										className="btn-close shadow-none"
										onClick={closeAddIncome}
										aria-label="Close"
									/>
								</div>
								<form onSubmit={submitAddIncome}>
									<div className="modal-body">
										{formError && (
											<div
												className="alert alert-danger py-2 small"
												role="alert"
											>
												{formError}
											</div>
										)}
										<div className="text-center mb-3">
											<div className="income-icon-preview mx-auto mb-2">
												{icon || DEFAULT_INCOME_ICON}
											</div>
											<div className="position-relative d-inline-block">
												<button
													type="button"
													className="btn btn-light border shadow-none btn-sm px-3"
													onClick={() => setShowIconPicker((v) => !v)}
												>
													{showIconPicker ? "Close Picker" : "Pick Emoji"}
												</button>
												{showIconPicker && (
													<div className="income-emoji-picker">
														<EmojiPicker
															onEmojiClick={(data) => {
																setIcon(data.emoji);
																setShowIconPicker(false);
															}}
															emojiStyle={EmojiStyle.NATIVE}
															theme={Theme.LIGHT}
															width={320}
															height={360}
															searchPlaceholder="Search emoji..."
															previewConfig={{ showPreview: false }}
														/>
													</div>
												)}
											</div>
										</div>
										<div className="row g-3">
											<div className="col-12">
												<label htmlFor="incomeSource" className="form-label">
													Source
												</label>
												<input
													id="incomeSource"
													type="text"
													className="form-control shadow-none"
													placeholder="e.g. Salary, Freelance"
													value={source}
													onChange={(e) => setSource(e.target.value)}
													maxLength={100}
													required
												/>
											</div>
											<div className="col-12">
												<label htmlFor="incomeAmount" className="form-label">
													Amount
												</label>
												<input
													id="incomeAmount"
													type="number"
													min="0.01"
													step="0.01"
													className="form-control shadow-none"
													placeholder="0.00"
													value={amount}
													onChange={(e) => setAmount(e.target.value)}
													required
												/>
											</div>
											<div className="col-12">
												<label htmlFor="incomeDate" className="form-label">
													Date
												</label>
												<input
													id="incomeDate"
													type="date"
													className="form-control shadow-none"
													value={date}
													onChange={(e) => setDate(e.target.value)}
													required
												/>
											</div>
										</div>
									</div>
									<div className="modal-footer">
										<button
											type="button"
											className="btn btn-outline-secondary shadow-none"
											onClick={closeAddIncome}
											disabled={saving}
										>
											Cancel
										</button>
										<button
											type="submit"
											className="btn btn-primary shadow-none"
											disabled={saving}
										>
											{saving && (
												<span
													className="spinner-border spinner-border-sm me-1"
													role="status"
												/>
											)}
											{saving ? "Adding..." : "Add Income"}
										</button>
									</div>
								</form>
							</div>
						</div>
					</div>
				)}
				{showAddIncome && <div className="modal-backdrop fade show" />}
			</div>
		</div>
	);
}
