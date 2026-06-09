import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpenseSummary,
} from "@/controllers/expense.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

router.get("/", getExpenses);
router.get("/summary", getExpenseSummary);
router.get("/:id", getExpenseById);
router.post("/", requireRole("OWNER", "ADMIN", "STAFF"), createExpense);
router.put("/:id", requireRole("OWNER", "ADMIN", "STAFF"), updateExpense);
router.delete("/:id", requireRole("OWNER", "ADMIN"), deleteExpense);

export default router;
