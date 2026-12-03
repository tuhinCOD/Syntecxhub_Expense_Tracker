import { db } from "@/database/index.js";
import { incomes } from "@/modules/income/database/models/income.js";

export const table = incomes;

export default async function IncomeSeeder() {
	const rows: (typeof incomes.$inferInsert)[] = [
		// Add your seed data here
		// Example:
		// { name: "Income 1" },
	];

	for (const row of rows) {
		await db.insert(incomes).values(row);
	}

	console.log("Income seeder completed");
}
