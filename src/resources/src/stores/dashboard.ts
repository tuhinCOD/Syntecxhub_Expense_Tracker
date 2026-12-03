import axios from "axios";

export type DashboardSummary = {
	totalBalance: number;
	totalIncome: number;
	totalExpense: number;
};

export type DashboardTransaction = {
	id: number;
	type: "income" | "expense";
	title: string;
	icon: string;
	amount: number;
	date: string;
};

type ApiResponse<T> = { message: string; data?: T };

async function get<T>(path: string): Promise<T> {
	try {
		const response = await axios.get<ApiResponse<T>>(`/api/dashboard${path}`);
		if (response.data.data === undefined) {
			throw new Error(response.data.message || "No data returned");
		}
		return response.data.data;
	} catch (error: unknown) {
		if (axios.isAxiosError(error)) {
			const data = error.response?.data as { message?: string };
			throw new Error(
				String(data?.message || error.message || "Request failed"),
			);
		}
		throw error instanceof Error ? error : new Error("Request failed");
	}
}

export function fetchDashboardSummary() {
	return get<DashboardSummary>("/summary");
}

export function fetchRecentTransactions(limit = 5) {
	return get<DashboardTransaction[]>(`/recent-transactions?limit=${limit}`);
}

export type PeriodItem = {
	id: number;
	title: string;
	icon: string;
	amount: number;
	date: string;
};

export type PeriodIncome = {
	total: number;
	items: PeriodItem[];
};

export function fetchPeriodExpenses(days = 30, limit = 5) {
	return get<PeriodItem[]>(`/expenses?days=${days}&limit=${limit}`);
}

export function fetchPeriodIncome(days = 60, limit = 5) {
	return get<PeriodIncome>(`/income?days=${days}&limit=${limit}`);
}

export type DashboardChartPoint = {
	date: string;
	label: string;
	amount: number;
};

export function fetchExpensesChart(days = 30) {
	return get<DashboardChartPoint[]>(`/expenses/chart?days=${days}`);
}
