import { relations } from "drizzle-orm";
import {
	integer,
	numeric,
	pgTable,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";
import { users } from "@/modules/auth/database/models/user.js";

export const expenses = pgTable("expenses", {
	id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
	icon: varchar("icon", { length: 255 }).notNull(),
	source: varchar("source", { length: 100 }).notNull(),
	amount: numeric("amount", {
		precision: 12,
		scale: 2,
		mode: "number",
	}).notNull(),
	date: timestamp("date").notNull(),
	userId: integer("user_id")
		.notNull()
		.references(() => users.id, { onUpdate: "cascade", onDelete: "cascade" }),
	createdAt: timestamp("created_at").defaultNow().notNull(),
	updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const expensesRelations = relations(expenses, ({ one }) => ({
	user: one(users, {
		fields: [expenses.userId],
		references: [users.id],
	}),
}));
