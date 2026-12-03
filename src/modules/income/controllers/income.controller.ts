import { and, desc, eq, gte } from "drizzle-orm";
import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { z } from "zod";
import { db } from "@/database";
import logger from "@/framework/logger/logger";
import { incomes } from "@/modules/income/database/models/income.js";

const CHART_DAYS = 10;
const DEFAULT_SOURCE_LIMIT = 5;
const MAX_SOURCE_LIMIT = 50;

const CreateIncomeSchema = z.object({
	icon: z.string().trim().min(1).max(255).optional(),
	source: z.string().trim().min(1).max(100),
	amount: z.coerce.number().positive(),
	date: z.coerce.date(),
});

const dayKey = (date: Date) =>
	`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

function authenticatedUserId(req: Request): number | null {
	const id = req.auth?.id;
	const userId = Number(id);
	return id === undefined || Number.isNaN(userId) ? null : userId;
}

/**
 * GET /income/summary
 * Returns daily income totals for the authenticated user.
 */
export const summary = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}

	try {
		const now = new Date();
		const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
		start.setDate(start.getDate() - CHART_DAYS + 1);

		const rows = await db
			.select({ amount: incomes.amount, date: incomes.date })
			.from(incomes)
			.where(and(eq(incomes.userId, userId), gte(incomes.date, start)));

		const totals = new Map<string, number>();
		for (const row of rows) {
			const key = dayKey(new Date(row.date));
			totals.set(key, (totals.get(key) ?? 0) + Number(row.amount));
		}

		const chart = Array.from({ length: CHART_DAYS }, (_, index) => {
			const day = new Date(start);
			day.setDate(start.getDate() + index);
			const key = dayKey(day);

			return {
				date: key,
				label: day.toLocaleDateString("en-US", {
					month: "short",
					day: "numeric",
				}),
				amount: Number((totals.get(key) ?? 0).toFixed(2)),
			};
		});

		const total = Number(
			chart.reduce((sum, item) => sum + item.amount, 0).toFixed(2),
		);

		return res.status(StatusCodes.OK).json({
			message: "Income summary fetched successfully",
			data: { total, chart },
		});
	} catch (error) {
		logger.error("Income summary error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch income summary" });
	}
};

/**
 * GET /income
 * Returns the latest income records of the authenticated user.
 */
export const index = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}

	try {
		const requestedLimit = Number.parseInt(String(req.query.limit ?? ""), 10);
		const limit = Math.min(
			Math.max(
				Number.isNaN(requestedLimit) ? DEFAULT_SOURCE_LIMIT : requestedLimit,
				1,
			),
			MAX_SOURCE_LIMIT,
		);

		const rows = await db.query.incomes.findMany({
			where: eq(incomes.userId, userId),
			orderBy: [desc(incomes.date), desc(incomes.id)],
			limit,
		});

		const data = rows.map((row) => ({
			id: row.id,
			source: row.source,
			icon: row.icon,
			amount: Number(row.amount),
			date: row.date.toISOString(),
		}));

		return res.status(StatusCodes.OK).json({
			message: "Income list fetched successfully",
			data,
		});
	} catch (error) {
		logger.error("Income list error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to fetch income list" });
	}
};

/**
 * GET /income/:id
 * Returns a single income resource by id.
 */
export const show = async (req: Request, res: Response) => {
	res.json({
		message: "income fetched successfully",
		data: { id: req.params.id, name: "" },
	});
};

/**
 * POST /income
 * Creates a new income resource for the authenticated user.
 */
export const store = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}

	const parsed = CreateIncomeSchema.safeParse(req.body);
	if (!parsed.success) {
		return res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({
			message: "Invalid income data",
			errors: z.flattenError(parsed.error),
		});
	}

	try {
		const { icon, source, amount, date } = parsed.data;
		const [created] = await db
			.insert(incomes)
			.values({
				icon: icon || "bi-wallet2",
				source,
				amount,
				date,
				userId,
			})
			.returning();

		return res.status(StatusCodes.CREATED).json({
			message: "Income created successfully",
			data: {
				id: created.id,
				source: created.source,
				icon: created.icon,
				amount: Number(created.amount),
				date: created.date.toISOString(),
			},
		});
	} catch (error) {
		logger.error("Income create error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to create income" });
	}
};

/**
 * PUT /income/:id
 * Updates an existing income resource by id and body.
 */
export const update = async (req: Request, res: Response) => {
	res.json({
		message: "income updated successfully",
		data: { id: req.params.id, ...req.body },
	});
};

/**
 * DELETE /income/:id
 * Deletes an income resource by id.
 */
export const destroy = async (req: Request, res: Response) => {
	const userId = authenticatedUserId(req);
	if (!userId) {
		return res
			.status(StatusCodes.UNAUTHORIZED)
			.json({ message: "Authentication required" });
	}

	const id = Number(req.params.id);
	if (!Number.isInteger(id) || id <= 0) {
		return res
			.status(StatusCodes.BAD_REQUEST)
			.json({ message: "Invalid income id" });
	}

	try {
		const [deleted] = await db
			.delete(incomes)
			.where(and(eq(incomes.id, id), eq(incomes.userId, userId)))
			.returning({ id: incomes.id });

		if (!deleted) {
			return res
				.status(StatusCodes.NOT_FOUND)
				.json({ message: "Income not found" });
		}

		return res.status(StatusCodes.OK).json({
			message: "income deleted successfully",
			data: { id: deleted.id },
		});
	} catch (error) {
		logger.error("Income delete error:", { error });
		return res
			.status(StatusCodes.INTERNAL_SERVER_ERROR)
			.json({ message: "Failed to delete income" });
	}
};
