import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
  adjustStock,
  getItemAdjustments,
} from "@/controllers/item.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

router.get("/", getItems);
router.get("/:id", getItemById);
router.post("/", requireRole("OWNER", "ADMIN", "STAFF"), createItem);
router.put("/:id", requireRole("OWNER", "ADMIN", "STAFF"), updateItem);
router.delete("/:id", requireRole("OWNER", "ADMIN"), deleteItem);

// Stock & price adjustment history
router.patch("/:id/stock", requireRole("OWNER", "ADMIN", "STAFF"), adjustStock);
router.get("/:id/adjustments", getItemAdjustments);

export default router;
