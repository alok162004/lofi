import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getOverdueReminders,
  markReminderSent,
  getReminderStats,
} from "@/controllers/reminder.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

router.get("/overdue", getOverdueReminders);
router.get("/stats", getReminderStats);
router.post("/mark-sent", requireRole("OWNER", "ADMIN", "STAFF"), markReminderSent);

export default router;
