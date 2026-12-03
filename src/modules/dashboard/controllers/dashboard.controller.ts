import { and, desc, eq, gte, sql } from "drizzle-orm";
import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { db } from "@/database";
import logger from "@/framework/logger/logger";
import { expenses } from "@/modules/expense/database/models/expense.js";
import { incomes } from "@/modules/income/database/models/income.js";

function authenticatedUserId(req: Request): number | null {
	const id = req.auth?.id;
	const userId = Number(id);
	return id === undefined || Number.isNaN(userId) ? null : userId;
}

export const summary = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}

	try {
		const [incomeRow] = await db
			.select({ total: sql<number>`coalesce(sum(${incomes.amount}), 0)` })
			.from(incomes)
			.where(eq(incomes.userId, userId));
		const [expenseRow] = await db
			.select({ total: sql<number>`coalesce(sum(${expenses.amount}), 0)` })
			.from(expenses)
			.where(eq(expenses.userId, userId));

		const totalIncome = Number(Number(incomeRow?.total ?? 0).toFixed(2));
		const totalExpense = Number(Number(expenseRow?.total ?? 0).toFixed(2));
		const totalBalance = Number((totalIncome - totalExpense).toFixed(2));

		return res.status(StatusCodes.OK).json({
			message: "Dashboard summary fetched successfully",
			data: { totalBalance, totalIncome, totalExpense },
		});
	} catch (error) {
		logger.error("Dashboard summary error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch dashboard summary" });
	}
};

export const recentTransactions = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}

	try {
		const limit = Math.min(
			Math.max(Number.parseInt(String(req.query.limit ?? "5"), 10) || 5, 1),
			20,
		);

		const [incomeRows, expenseRows] = await Promise.all([
			db.query.incomes.findMany({
				where: eq(incomes.userId, userId),
				orderBy: [desc(incomes.date), desc(incomes.id)],
				limit,
			}),
			db.query.expenses.findMany({
				where: eq(expenses.userId, userId),
				orderBy: [desc(expenses.date), desc(expenses.id)],
				limit,
			}),
		]);

		const data = [
			...incomeRows.map((row) => ({
				id: row.id,
				type: "income" as const,
				title: row.source,
				icon: row.icon,
				amount: Number(row.amount),
				date: row.date.toISOString(),
			})),
			...expenseRows.map((row) => ({
				id: row.id,
				type: "expense" as const,
				title: row.source,
				icon: row.icon,
				amount: Number(row.amount),
				date: row.date.toISOString(),
			})),
		]
			.sort(
				(a, b) =>
					new Date(b.date).getTime() - new Date(a.date).getTime() ||
					b.id - a.id,
			)
			.slice(0, limit);

		return res.status(StatusCodes.OK).json({
			message: "Recent transactions fetched successfully",
			data,
		});
	} catch (error) {
		logger.error("Dashboard recent transactions error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch recent transactions" });
	}
};

export const periodExpenses = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}
	try {
		const days = Math.min(
			Math.max(Number.parseInt(String(req.query.days ?? "30"), 10) || 30, 1),
			365,
		);
		const limit = Math.min(
			Math.max(Number.parseInt(String(req.query.limit ?? "5"), 10) || 5, 1),
			20,
		);
		const start = new Date();
		start.setDate(start.getDate() - days + 1);
		start.setHours(0, 0, 0, 0);

		const rows = await db.query.expenses.findMany({
			where: and(eq(expenses.userId, userId), gte(expenses.date, start)),
			orderBy: [desc(expenses.date), desc(expenses.id)],
			limit,
		});

		return res.status(StatusCodes.OK).json({
			message: "Period expenses fetched successfully",
			data: rows.map((row) => ({
				id: row.id,
				title: row.source,
				icon: row.icon,
				amount: Number(row.amount),
				date: row.date.toISOString(),
			})),
		});
	} catch (error) {
		logger.error("Dashboard period expenses error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch period expenses" });
	}
};

export const periodIncome = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}
	try {
		const days = Math.min(
			Math.max(Number.parseInt(String(req.query.days ?? "60"), 10) || 60, 1),
			365,
		);
		const limit = Math.min(
			Math.max(Number.parseInt(String(req.query.limit ?? "5"), 10) || 5, 1),
			20,
		);
		const start = new Date();
		start.setDate(start.getDate() - days + 1);
		start.setHours(0, 0, 0, 0);

		const rows = await db.query.incomes.findMany({
			where: and(eq(incomes.userId, userId), gte(incomes.date, start)),
			orderBy: [desc(incomes.date), desc(incomes.id)],
			limit,
		});

		const [totalRow] = await db
			.select({ total: sql<number>`coalesce(sum(${incomes.amount}), 0)` })
			.from(incomes)
			.where(and(eq(incomes.userId, userId), gte(incomes.date, start)));

		return res.status(StatusCodes.OK).json({
			message: "Period income fetched successfully",
			data: {
				total: Number(Number(totalRow?.total ?? 0).toFixed(2)),
				items: rows.map((row) => ({
					id: row.id,
					title: row.source,
					icon: row.icon,
					amount: Number(row.amount),
					date: row.date.toISOString(),
				})),
			},
		});
	} catch (error) {
		logger.error("Dashboard period income error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch period income" });
	}
};

export const expensesChart = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}
	try {
		const days = Math.min(
			Math.max(Number.parseInt(String(req.query.days ?? "30"), 10) || 30, 1),
			365,
		);
		const start = new Date();
		start.setHours(0, 0, 0, 0);
		start.setDate(start.getDate() - days + 1);

		const rows = await db
			.select({ amount: expenses.amount, source: expenses.source })
			.from(expenses)
			.where(and(eq(expenses.userId, userId), gte(expenses.date, start)));

		const totals = new Map<string, number>();
		for (const row of rows) {
			totals.set(
				row.source,
				(totals.get(row.source) ?? 0) + Number(row.amount),
			);
		}

		const chart = Array.from(totals, ([source, amount]) => ({
			date: source,
			label: source,
			amount: Number(amount.toFixed(2)),
		})).sort((a, b) => b.amount - a.amount);

		return res.status(StatusCodes.OK).json({
			message: "Expense chart fetched successfully",
			data: chart,
		});
	} catch (error) {
		logger.error("Dashboard expenses chart error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch expense chart" });
	}
};
