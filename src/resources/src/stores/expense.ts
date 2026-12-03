import axios from "axios";

export type ExpenseChartPoint = {
	date: string;
	label: string;
	amount: number;
};

export type ExpenseSummary = {
	total: number;
	chart: ExpenseChartPoint[];
};

export type CreateExpensePayload = {
	source: string;
	amount: number;
	date: string;
	icon?: string;
};

export type ExpenseSource = {
	id: number;
	source: string;
	icon: string;
	amount: number;
	date: string;
};

type ApiResponse<T> = { message: string; data?: T };

async function request<T>(
	method: "GET" | "POST" | "DELETE",
	path: string,
	payload?: unknown,
): Promise<T> {
	try {
		const response = await axios.request<ApiResponse<T>>({
			method,
			url: `/api/expense${path}`,
			data: payload,
		});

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

export function fetchExpenseSummary() {
	return request<ExpenseSummary>("GET", "/summary");
}

export function fetchExpenseSources(limit = 5) {
	return request<ExpenseSource[]>("GET", `?limit=${limit}`);
}

export function createExpense(payload: CreateExpensePayload) {
	return request<ExpenseSource>("POST", "/", payload);
}

export function deleteExpense(id: number) {
	return request<{ id: number }>("DELETE", `/${id}`);
}
