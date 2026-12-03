import { relations } from "drizzle-orm";
import {
	integer,
	numeric,
	pgTable,
	timestamp,
	varchar,
} from "drizzle-orm/pg-core";
import { users } from "@/modules/auth/database/models/user.js";

export const incomes = pgTable("incomes", {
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

export const incomesRelations = relations(incomes, ({ one }) => ({
	user: one(users, {
		fields: [incomes.userId],
		references: [users.id],
	}),
}));
