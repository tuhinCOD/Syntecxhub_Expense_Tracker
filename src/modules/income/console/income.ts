import { Queue } from "bullmq";

import { redis } from "@/framework/redis/redis.js";

export const incomeQueue = new Queue("default", {
	connection: redis,
});

export async function incomeJob(data: Record<string, unknown> = {}) {
	return incomeQueue.add("income", data);
}
