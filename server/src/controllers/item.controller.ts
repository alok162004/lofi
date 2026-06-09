import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import * as ItemService from "@/services/item.service";
import { sendSuccess, sendCreated, sendNotFound, sendError } from "@/utils/response";

export const getItems = async (req: AuthRequest, res: Response) => {
  try {
    const { search, lowStock } = req.query as Record<string, string>;
    const items = await ItemService.getAll(req.businessId!, {
      search,
      lowStock: lowStock === "true",
    });
    return sendSuccess(res, items);
  } catch (err) {
    return sendError(res, "Failed to fetch items", 500, err);
  }
};

export const getItemById = async (req: AuthRequest, res: Response) => {
  try {
    const item = await ItemService.getById(req.params.id as string, req.businessId!);
    if (!item) return sendNotFound(res, "Item not found");
    return sendSuccess(res, item);
  } catch (err) {
    return sendError(res, "Failed to fetch item", 500, err);
  }
};

export const createItem = async (req: AuthRequest, res: Response) => {
  try {
    const item = await ItemService.create(req.businessId!, req.body);
    return sendCreated(res, item, "Item created");
  } catch (err) {
    return sendError(res, "Failed to create item", 500, err);
  }
};

export const updateItem = async (req: AuthRequest, res: Response) => {
  try {
    await ItemService.update(req.params.id as string, req.businessId!, req.body);
    return sendSuccess(res, null, "Item updated");
  } catch (err) {
    return sendError(res, "Failed to update item", 500, err);
  }
};

export const deleteItem = async (req: AuthRequest, res: Response) => {
  try {
    await ItemService.remove(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Item deleted");
  } catch (err) {
    return sendError(res, "Failed to delete item", 500, err);
  }
};

export const adjustStock = async (req: AuthRequest, res: Response) => {
  try {
    const { delta, reason } = req.body;
    const item = await ItemService.adjustStock(
      req.params.id as string,
      req.businessId!,
      Number(delta),
      reason
    );
    return sendSuccess(res, item, "Stock adjusted");
  } catch (err) {
    return sendError(res, "Failed to adjust stock", 500, err);
  }
};

export const getItemAdjustments = async (req: AuthRequest, res: Response) => {
  try {
    const adjustments = await ItemService.getAdjustments(req.params.id as string, req.businessId!);
    return sendSuccess(res, adjustments);
  } catch (err) {
    return sendError(res, "Failed to fetch adjustments", 500, err);
  }
};
