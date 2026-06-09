import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  updateStatus,
  deleteInvoice,
  generatePdf,
  convertInvoice,
} from "@/controllers/invoice.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

router.get("/", getInvoices);
router.get("/:id", getInvoiceById);
router.post("/", requireRole("OWNER", "ADMIN", "STAFF"), createInvoice);
router.put("/:id", requireRole("OWNER", "ADMIN"), updateInvoice);
router.patch("/:id/status", requireRole("OWNER", "ADMIN", "STAFF"), updateStatus);
router.delete("/:id", requireRole("OWNER", "ADMIN"), deleteInvoice);
router.get("/:id/pdf", generatePdf);
// Convert quotation/proforma/delivery challan → sale invoice
router.post("/:id/convert", requireRole("OWNER", "ADMIN", "STAFF"), convertInvoice);

export default router;

