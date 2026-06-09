import { Router } from "express";
import { authenticate } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import {
  getSalesSummary,
  getItemReport,
  getPartyLedger,
  getGstr1,
  getProfitLoss,
  getAgingReport,
  getPurchaseRegister,
  exportInvoices,
  exportItems,
  exportGstr1,
  getGstr3b,
  getBalanceSheet,
  getDayBook,
} from "@/controllers/report.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

// ─── Dashboard & Summary ─────────────────────────────────────────
router.get("/sales", getSalesSummary);
router.get("/items", getItemReport);
router.get("/party/:partyId/ledger", getPartyLedger);

// ─── GST Reports ─────────────────────────────────────────────────
router.get("/gstr1", getGstr1);
router.get("/gstr3b", getGstr3b);

// ─── Financial Reports ───────────────────────────────────────────
router.get("/pl", getProfitLoss);
router.get("/balance-sheet", getBalanceSheet);
router.get("/day-book", getDayBook);
router.get("/aging", getAgingReport);
router.get("/purchases", getPurchaseRegister);

// ─── Excel Exports ───────────────────────────────────────────────
router.get("/export/invoices", exportInvoices);
router.get("/export/items", exportItems);
router.get("/export/gstr1", exportGstr1);

export default router;
