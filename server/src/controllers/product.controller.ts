import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import * as ProductService from "@/services/product.service";
import { sendSuccess, sendCreated, sendNotFound, sendError } from "@/utils/response";

export const getProducts = async (req: AuthRequest, res: Response) => {
  try {
    const { search, category } = req.query as Record<string, string>;
    const products = await ProductService.getAll(req.businessId!, { search, category });
    return sendSuccess(res, products);
  } catch (err) {
    return sendError(res, "Failed to fetch products", 500, err);
  }
};

export const getProductById = async (req: AuthRequest, res: Response) => {
  try {
    const product = await ProductService.getById(req.params.id as string, req.businessId!);
    if (!product) return sendNotFound(res, "Product not found");
    return sendSuccess(res, product);
  } catch (err) {
    return sendError(res, "Failed to fetch product", 500, err);
  }
};

export const createProduct = async (req: AuthRequest, res: Response) => {
  try {
    const product = await ProductService.create(req.businessId!, req.body);
    return sendCreated(res, product, "Product created");
  } catch (err) {
    return sendError(res, "Failed to create product", 500, err);
  }
};

export const updateProduct = async (req: AuthRequest, res: Response) => {
  try {
    await ProductService.update(req.params.id as string, req.businessId!, req.body);
    return sendSuccess(res, null, "Product updated");
  } catch (err) {
    return sendError(res, "Failed to update product", 500, err);
  }
};

export const deleteProduct = async (req: AuthRequest, res: Response) => {
  try {
    await ProductService.remove(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Product deleted");
  } catch (err) {
    return sendError(res, "Failed to delete product", 500, err);
  }
};

export const addItemToProduct = async (req: AuthRequest, res: Response) => {
  try {
    const { itemId } = req.body;
    const result = await ProductService.addItem(req.params.id as string, itemId, req.businessId!);
    return sendCreated(res, result, "Item linked to product");
  } catch (err) {
    return sendError(res, "Failed to link item to product", 500, err);
  }
};

export const removeItemFromProduct = async (req: AuthRequest, res: Response) => {
  try {
    await ProductService.removeItem(req.params.id as string, req.params.itemId as string, req.businessId!);
    return sendSuccess(res, null, "Item removed from product");
  } catch (err) {
    return sendError(res, "Failed to remove item from product", 500, err);
  }
};

export const applyDeduction = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, reason, itemIds } = req.body;
    const result = await ProductService.applyDeduction(
      req.params.id as string,
      req.businessId!,
      Number(amount),
      reason,
      itemIds
    );
    return sendCreated(res, result, "Deduction applied");
  } catch (err) {
    return sendError(res, "Failed to apply deduction", 500, err);
  }
};
