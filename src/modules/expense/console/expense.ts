import { Queue } from "bullmq";

import { redis } from "@/framework/redis/redis.js";

export const expenseQueue = new Queue("default", {
	connection: redis,
});

export async function expenseJob(data: Record<string, unknown> = {}) {
	return expenseQueue.add("expense", data);
}
