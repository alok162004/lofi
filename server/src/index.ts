import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import logger, { morganStream } from "@/config/logger";

import { env } from "@/config/env";
import { globalRateLimit } from "@/middleware/rateLimit.middleware";
import prisma from "@/config/db";

import authRoutes from "@/routes/auth.routes";
import productRoutes from "@/routes/product.routes";
import itemRoutes from "@/routes/item.routes";
import partyRoutes from "@/routes/party.routes";
import invoiceRoutes from "@/routes/invoice.routes";
import reportRoutes from "@/routes/report.routes";
import expenseRoutes from "@/routes/expense.routes";
import unitRoutes from "@/routes/unit.routes";
import bankRoutes from "@/routes/bank.routes";
import reminderRoutes from "@/routes/reminder.routes";
import settingsRoutes from "@/routes/settings.routes";
import importExportRoutes from "@/routes/importexport.routes";
import { startReminderCron } from "@/utils/reminder.cron";

const app = express();

// ─── Security & Parsing ────────────────────────────────────────
app.use(helmet());
app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan("dev", { stream: morganStream }));
app.use(globalRateLimit);

// ─── Routes ────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/items", itemRoutes);
app.use("/api/parties", partyRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/units", unitRoutes);
app.use("/api/bank", bankRoutes);
app.use("/api/reminders", reminderRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/data", importExportRoutes);

// ─── Health Check ──────────────────────────────────────────────
app.get("/api/health", async (_req, res) => {
  const status: Record<string, string> = {};

  // Test DB
  try {
    await prisma.$queryRaw`SELECT 1`;
    status.database = "healthy";
  } catch {
    status.database = "unhealthy";
  }

  // Test Supabase Auth
  try {
    const r = await fetch(`${env.SUPABASE_URL}/auth/v1/health`, {
      headers: { "apikey": env.SUPABASE_ANON_KEY },
      signal: AbortSignal.timeout(5000),
    });
    status.supabase_auth = (r.ok || r.status === 401) ? "healthy" : "unhealthy";
  } catch {
    status.supabase_auth = "unreachable";
  }

  const allHealthy = Object.values(status).every((s) => s === "healthy");
  res.status(allHealthy ? 200 : 503).json({
    status: allHealthy ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    services: status,
  });
});

// ─── 404 Handler ───────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// ─── Startup Health Check ──────────────────────────────────────
async function checkHealth() {
  logger.info("🔍 Running startup health checks...");

  // 1. Prisma / PostgreSQL
  try {
    await prisma.$queryRaw`SELECT 1`;
    logger.info("✅ Database (Supabase PostgreSQL)  — Connected");
  } catch (err: any) {
    logger.error("❌ Database (Supabase PostgreSQL)  — FAILED: " + err.message);
  }

  // 2. Supabase Auth API
  try {
    const r = await fetch(`${env.SUPABASE_URL}/auth/v1/health`, {
      headers: { "apikey": env.SUPABASE_ANON_KEY },
      signal: AbortSignal.timeout(6000),
    });
    if (r.ok || r.status === 401) {
      logger.info("✅ Supabase Auth API             — Reachable");
    } else {
      logger.warn(`⚠️  Supabase Auth API             — Responded ${r.status}`);
    }
  } catch (err: any) {
    logger.error("❌ Supabase Auth API             — UNREACHABLE: " + err.message);
  }
}

// ─── Global error handler ──────────────────────────────────────
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  logger.error(err.stack || err.message || err);
  res.status(err.status || 500).json({ success: false, message: err.message || "Internal server error" });
});

// Unhandled promise rejections
process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled Rejection: " + reason);
});

// ─── Start ─────────────────────────────────────────────────────
app.listen(env.PORT, async () => {
  logger.info(`🚀 Neb.ai Server running on http://localhost:${env.PORT} [${env.NODE_ENV}]`);
  await checkHealth();
  startReminderCron();
});

export default app;
