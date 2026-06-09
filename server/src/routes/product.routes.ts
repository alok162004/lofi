import { Router } from "express";
import { authenticate } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addItemToProduct,
  removeItemFromProduct,
  applyDeduction,
} from "@/controllers/product.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post("/", createProduct);
router.put("/:id", updateProduct);
router.delete("/:id", deleteProduct);

// Item management within a product
router.post("/:id/items", addItemToProduct);
router.delete("/:id/items/:itemId", removeItemFromProduct);

// Deduction — RULE 5: applies full amount to each item independently
router.post("/:id/deductions", applyDeduction);

export default router;
