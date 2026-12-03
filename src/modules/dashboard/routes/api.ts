import { Router } from "express";
import { authenticate } from "@/middlewares/auth.js";
import {
	expensesChart,
	periodExpenses,
	periodIncome,
	recentTransactions,
	summary,
} from "@/modules/dashboard/controllers/dashboard.controller.js";

const router = Router();

router.use(authenticate);
router.get("/summary", summary);
router.get("/recent-transactions", recentTransactions);
router.get("/expenses", periodExpenses);
router.get("/expenses/chart", expensesChart);
router.get("/income", periodIncome);

export default router;
