import { Router, Response } from "express";
import { authenticate, AuthRequest } from "@/middleware/auth.middleware";
import { requireBusinessId } from "@/middleware/tenant.middleware";
import * as bank from "@/services/bank.service";
import { sendSuccess, sendError } from "@/utils/response";

const router = Router();
router.use(authenticate, requireBusinessId);

// ─── Accounts ─────────────────────────────────────────────────

// GET /api/bank/accounts — all bank accounts + summary
router.get("/accounts", async (req: AuthRequest, res: Response) => {
  try {
    const data = await bank.getAllAccounts(req.businessId!);
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// GET /api/bank/summary — total balance, cash, bank breakdown
router.get("/summary", async (req: AuthRequest, res: Response) => {
  try {
    const data = await bank.getSummary(req.businessId!);
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// GET /api/bank/accounts/:id — account + last 50 transactions
router.get("/accounts/:id", async (req: AuthRequest, res: Response) => {
  try {
    const data = await bank.getAccountById(req.params.id as string, req.businessId!);
    if (!data) return sendError(res, "Account not found", 404);
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// POST /api/bank/accounts — create account
router.post("/accounts", async (req: AuthRequest, res: Response) => {
  try {
    const data = await bank.createAccount(req.businessId!, req.body);
    return sendSuccess(res, data, "Account created", 201);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// PUT /api/bank/accounts/:id — update account
router.put("/accounts/:id", async (req: AuthRequest, res: Response) => {
  try {
    await bank.updateAccount(req.params.id as string, req.businessId!, req.body);
    return sendSuccess(res, null, "Account updated");
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// DELETE /api/bank/accounts/:id — delete (blocked if has transactions)
router.delete("/accounts/:id", async (req: AuthRequest, res: Response) => {
  try {
    await bank.deleteAccount(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Account deleted");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

// ─── Transactions ─────────────────────────────────────────────

// GET /api/bank/accounts/:id/transactions
router.get("/accounts/:id/transactions", async (req: AuthRequest, res: Response) => {
  try {
    const { from, to, type, page, limit } = req.query as any;
    const data = await bank.getTransactions(req.params.id as string, req.businessId!, {
      from, to, type,
      page: page ? parseInt(page) : 1,
      limit: limit ? parseInt(limit) : 50,
    });
    return sendSuccess(res, data);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// POST /api/bank/transactions — manual transaction entry
router.post("/transactions", async (req: AuthRequest, res: Response) => {
  try {
    const data = await bank.createTransaction(req.businessId!, req.body);
    return sendSuccess(res, data, "Transaction recorded", 201);
  } catch (err: any) {
    return sendError(res, err.message);
  }
});

// POST /api/bank/transfer — transfer between accounts
router.post("/transfer", async (req: AuthRequest, res: Response) => {
  try {
    const { fromAccountId, toAccountId, amount, description, reference } = req.body;
    if (!fromAccountId || !toAccountId || !amount) {
      return sendError(res, "fromAccountId, toAccountId and amount are required", 400);
    }
    await bank.transferFunds(
      req.businessId!,
      fromAccountId,
      toAccountId,
      amount,
      description,
      reference
    );
    return sendSuccess(res, null, "Transfer successful");
  } catch (err: any) {
    return sendError(res, err.message, 400);
  }
});

export default router;
