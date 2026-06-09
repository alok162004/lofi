import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getParties,
  getPartyById,
  createParty,
  updateParty,
  deleteParty,
} from "@/controllers/party.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

router.get("/", getParties);
router.get("/:id", getPartyById);
router.post("/", requireRole("OWNER", "ADMIN", "STAFF"), createParty);
router.put("/:id", requireRole("OWNER", "ADMIN", "STAFF"), updateParty);
router.delete("/:id", requireRole("OWNER", "ADMIN"), deleteParty);

export default router;
