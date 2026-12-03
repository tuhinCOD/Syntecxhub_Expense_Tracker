import axios from "axios";

export type IncomeChartPoint = {
	date: string;
	label: string;
	amount: number;
};

export type IncomeSummary = {
	total: number;
	chart: IncomeChartPoint[];
};

export type CreateIncomePayload = {
	source: string;
	amount: number;
	date: string;
	icon?: string;
};

export type IncomeSource = {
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
			url: `/api/income${path}`,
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

export function fetchIncomeSummary() {
	return request<IncomeSummary>("GET", "/summary");
}

export function fetchIncomeSources(limit = 5) {
	return request<IncomeSource[]>("GET", `?limit=${limit}`);
}

export function createIncome(payload: CreateIncomePayload) {
	return request<IncomeSource>("POST", "/", payload);
}

export function deleteIncome(id: number) {
	return request<{ id: number }>("DELETE", `/${id}`);
}
