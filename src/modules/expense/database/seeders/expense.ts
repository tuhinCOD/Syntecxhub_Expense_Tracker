import { db } from "@/database/index.js";
import { expenses } from "@/modules/expense/database/models/expense.js";

export const table = expenses;

export default async function ExpenseSeeder() {
	const rows: (typeof expenses.$inferInsert)[] = [
		// Add your seed data here
		// Example:
		// { name: "Expense 1" },
	];

	for (const row of rows) {
		await db.insert(expenses).values(row);
	}

	console.log("Expense seeder completed");
}
