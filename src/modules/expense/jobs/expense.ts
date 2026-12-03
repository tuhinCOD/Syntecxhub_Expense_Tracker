import { Worker } from "bullmq";

import { redis } from "@/framework/redis/redis.js";

export const expenseWorker = new Worker(
	"default",
	async (job) => {
		console.log("Processing job:", job.name, job.data);
	},
	{
		connection: redis,
	},
);

expenseWorker.on("completed", (job) => {
	console.log(`Job ${job.id} completed`);
});

expenseWorker.on("failed", (job, error) => {
	console.error(`Job ${job?.id} failed:`, error);
});
