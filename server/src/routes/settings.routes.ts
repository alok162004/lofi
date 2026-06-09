import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getSettings,
  updateSettings,
  getTeamMembers,
  updateMemberRole,
  removeMember,
} from "@/controllers/settings.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

// ─── Business Settings ───────────────────────────────────────────
router.get("/", getSettings);
router.put("/", requireRole("OWNER", "ADMIN"), updateSettings);

// ─── Team Members ────────────────────────────────────────────────
router.get("/team", getTeamMembers);
router.patch("/team/:memberId/role", requireRole("OWNER", "ADMIN"), updateMemberRole);
router.delete("/team/:memberId", requireRole("OWNER"), removeMember);

export default router;
