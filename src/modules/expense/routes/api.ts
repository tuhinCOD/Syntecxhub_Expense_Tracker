import { Router } from "express";
import { authenticate } from "@/middlewares/auth.js";
import {
	destroy,
	index,
	show,
	store,
	summary,
	update,
} from "@/modules/expense/controllers/expense.controller.js";

const router = Router();

router.use(authenticate);

router.get("/", index);
router.get("/summary", summary);
router.get("/:id", show);
router.post("/", store);
router.put("/:id", update);
router.delete("/:id", destroy);

export default router;
