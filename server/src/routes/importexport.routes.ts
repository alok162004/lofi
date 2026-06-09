import { Router } from "express";
import { authenticate, requireRole } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import multer from "multer";
import {
  importItems,
  importParties,
  exportItemsCSV,
  exportPartiesCSV,
  exportBackup,
  getItemTemplate,
  getPartyTemplate,
} from "@/controllers/importexport.controller";

const router = Router();
router.use(authenticate, requireBusinessId);

// Multer — memory storage, CSV/Excel only, 5MB max
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = ["text/csv", "application/vnd.ms-excel", "text/plain"].some((t) =>
      file.mimetype.includes(t)
    ) || file.originalname.endsWith(".csv");
    cb(null, ok ? true : false);
  },
});

// ─── Templates (download blank CSVs) ────────────────────────────
router.get("/template/items",   getItemTemplate);
router.get("/template/parties", getPartyTemplate);

// ─── Import ──────────────────────────────────────────────────────
router.post("/import/items",   requireRole("OWNER", "ADMIN"), upload.single("file"), importItems);
router.post("/import/parties", requireRole("OWNER", "ADMIN"), upload.single("file"), importParties);

// ─── Export ──────────────────────────────────────────────────────
router.get("/export/items",    exportItemsCSV);
router.get("/export/parties",  exportPartiesCSV);
router.get("/export/backup",   requireRole("OWNER"), exportBackup);

export default router;
