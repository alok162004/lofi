import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import * as ExpenseService from "@/services/expense.service";
import { sendSuccess, sendCreated, sendNotFound, sendError } from "@/utils/response";

export const getExpenses = async (req: AuthRequest, res: Response) => {
  try {
    const { category, from, to } = req.query as Record<string, string>;
    const expenses = await ExpenseService.getAll(req.businessId!, { category, from, to });
    return sendSuccess(res, expenses);
  } catch (err) {
    return sendError(res, "Failed to fetch expenses", 500, err);
  }
};

export const getExpenseById = async (req: AuthRequest, res: Response) => {
  try {
    const expense = await ExpenseService.getById(req.params.id as string, req.businessId!);
    if (!expense) return sendNotFound(res, "Expense not found");
    return sendSuccess(res, expense);
  } catch (err) {
    return sendError(res, "Failed to fetch expense", 500, err);
  }
};

export const createExpense = async (req: AuthRequest, res: Response) => {
  try {
    const expense = await ExpenseService.create(req.businessId!, req.body);
    return sendCreated(res, expense, "Expense recorded");
  } catch (err) {
    return sendError(res, "Failed to record expense", 500, err);
  }
};

export const updateExpense = async (req: AuthRequest, res: Response) => {
  try {
    await ExpenseService.update(req.params.id as string, req.businessId!, req.body);
    return sendSuccess(res, null, "Expense updated");
  } catch (err) {
    return sendError(res, "Failed to update expense", 500, err);
  }
};

export const deleteExpense = async (req: AuthRequest, res: Response) => {
  try {
    await ExpenseService.remove(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Expense deleted");
  } catch (err) {
    return sendError(res, "Failed to delete expense", 500, err);
  }
};

export const getExpenseSummary = async (req: AuthRequest, res: Response) => {
  try {
    const summary = await ExpenseService.getSummary(req.businessId!);
    return sendSuccess(res, summary);
  } catch (err) {
    return sendError(res, "Failed to fetch expense summary", 500, err);
  }
};
