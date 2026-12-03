import { useCallback, useEffect, useState } from "react";
import * as XLSX from "xlsx";

import {
	deleteExpense,
	type ExpenseSource,
	fetchExpenseSources,
} from "../../stores/expense";

const currency = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
	maximumFractionDigits: 0,
});

function ordinal(day: number) {
	const suffix =
		day % 10 === 1 && day !== 11
			? "st"
			: day % 10 === 2 && day !== 12
				? "nd"
				: day % 10 === 3 && day !== 13
					? "rd"
					: "th";

	return `${day}${suffix}`;
}

function formatDate(value: string) {
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return "";
	return `${ordinal(date.getDate())} ${date.toLocaleString("en-US", {
		month: "short",
	})} ${date.getFullYear()}`;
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

function SourceIcon({ icon }: { icon?: string }) {
	const value = icon?.trim();
	if (!value) return <i className="bi bi-receipt"></i>;
	if (isBootstrapIcon(value)) {
		if (value.startsWith("bi ")) return <i className={value}></i>;
		if (value.startsWith("bi-")) return <i className={`bi ${value}`}></i>;
		return <i className={`bi bi-${value}`}></i>;
	}
	return <span className="income-emoji-icon">{value}</span>;
}

function SourceItem({
	item,
	deleting,
	onDelete,
}: {
	item: ExpenseSource;
	deleting: boolean;
	onDelete: (item: ExpenseSource) => void;
}) {
	return (
		<div className="d-flex justify-content-between align-items-center gap-2 transaction-item">
			<div className="d-flex align-items-center gap-3">
				<div className="transaction-icon">
					<SourceIcon icon={item.icon} />
				</div>
				<div>
					<h6 className="transaction-title mb-1">{item.source}</h6>
					<p className="transaction-date mb-0">{formatDate(item.date)}</p>
				</div>
			</div>
			<div className="d-flex align-items-center gap-2">
				<button
					type="button"
					className="transaction-delete"
					onClick={() => onDelete(item)}
					disabled={deleting}
					aria-label={`Delete ${item.source}`}
				>
					<i
						className={`bi ${deleting ? "bi-hourglass-split" : "bi-trash"}`}
					></i>
				</button>
				<div className="transaction-amount expense">
					<span>- {currency.format(item.amount)}</span>
					<i className="bi bi-graph-down-arrow"></i>
				</div>
			</div>
		</div>
	);
}

export default function AllExpenses({ limit = 5 }: { limit?: number }) {
	const [sources, setSources] = useState<ExpenseSource[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [downloading, setDownloading] = useState(false);
	const [deletingId, setDeletingId] = useState<number | null>(null);
	const [pendingDelete, setPendingDelete] = useState<ExpenseSource | null>(
		null,
	);

	const loadSources = useCallback(() => {
		return fetchExpenseSources(limit)
			.then((data) => {
				setSources(data);
				setError("");
			})
			.catch((err: unknown) => {
				setError(
					err instanceof Error ? err.message : "Failed to load expenses",
				);
			})
			.finally(() => setLoading(false));
	}, [limit]);

	useEffect(() => {
		void loadSources();
		const onCreated = () => {
			void loadSources();
		};
		window.addEventListener("expense:created", onCreated);
		return () => {
			window.removeEventListener("expense:created", onCreated);
		};
	}, [loadSources]);

	const handleDelete = async () => {
		if (!pendingDelete) return;
		const id = pendingDelete.id;
		setPendingDelete(null);
		setDeletingId(id);
		setError("");
		try {
			await deleteExpense(id);
			setSources((prev) => prev.filter((item) => item.id !== id));
			window.dispatchEvent(new Event("expense:deleted"));
		} catch (err: unknown) {
			setError(err instanceof Error ? err.message : "Failed to delete expense");
		} finally {
			setDeletingId(null);
		}
	};

	const downloadXlsx = async () => {
		setDownloading(true);
		try {
			const all = await fetchExpenseSources(50);
			const rows = all.map((item) => ({
				Source: item.source,
				Amount: item.amount,
				Date: formatDate(item.date),
				Icon: item.icon,
			}));
			const ws = XLSX.utils.json_to_sheet(rows);
			const wb = XLSX.utils.book_new();
			XLSX.utils.book_append_sheet(wb, ws, "Expenses");
			XLSX.writeFile(wb, "expense-sources.xlsx");
		} catch (err: unknown) {
			setError(
				err instanceof Error ? err.message : "Failed to download expense",
			);
		} finally {
			setDownloading(false);
		}
	};

	return (
		<>
			<div className="card dashboard-card income-sources-card h-100">
				<div className="card-body p-4">
					<div className="d-flex justify-content-between align-items-center mb-4">
						<h5 className="section-title mb-0">All Expenses</h5>
						<button
							type="button"
							className="btn see-all-btn"
							onClick={downloadXlsx}
							disabled={downloading}
						>
							<i
								className={`bi ${downloading ? "bi-hourglass-split" : "bi-download"} me-2`}
							></i>
							{downloading ? "Downloading..." : "Download"}
						</button>
					</div>

					{loading ? (
						<div className="income-source-state">Loading expenses…</div>
					) : error ? (
						<div className="income-source-state text-danger">{error}</div>
					) : sources.length === 0 ? (
						<div className="income-source-state">No expenses yet.</div>
					) : (
						<div className="row g-4">
							{sources.map((item) => (
								<div className="col-12 col-md-6" key={item.id}>
									<SourceItem
										item={item}
										deleting={deletingId === item.id}
										onDelete={(item) => setPendingDelete(item)}
									/>
								</div>
							))}
						</div>
					)}
				</div>
			</div>

			{pendingDelete && (
				<>
					<div
						className="modal fade show d-block"
						tabIndex={-1}
						role="dialog"
						aria-modal="true"
						aria-labelledby="delete-expense-title"
					>
						<div className="modal-dialog modal-dialog-centered" role="document">
							<div className="modal-content border-0 shadow">
								<div className="modal-header bg-light text-dark">
									<h5 className="modal-title m-0" id="delete-expense-title">
										Delete Expense
									</h5>
									<button
										type="button"
										className="btn-close shadow-none"
										onClick={() => setPendingDelete(null)}
										aria-label="Close"
									/>
								</div>
								<div className="modal-body">
									<p className="mb-0">
										Are you sure you want to delete{" "}
										<strong>{pendingDelete.source}</strong>? This action cannot
										be undone.
									</p>
								</div>
								<div className="modal-footer">
									<button
										type="button"
										className="btn btn-outline-secondary"
										onClick={() => setPendingDelete(null)}
									>
										Cancel
									</button>
									<button
										type="button"
										className="btn btn-danger"
										onClick={handleDelete}
									>
										Delete
									</button>
								</div>
							</div>
						</div>
					</div>
					<div className="modal-backdrop fade show" />
				</>
			)}
		</>
	);
}
