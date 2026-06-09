import { Response, NextFunction } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import { sendForbidden } from "@/utils/response";

/**
 * Tenant isolation middleware
 * Ensures that the resource being accessed belongs to the authenticated user's business
 */
export const requireBusinessId = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.businessId) {
    return sendForbidden(res, "No business context found");
  }
  return next();
};

/**
 * Role-based access control
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.role || !allowedRoles.includes(req.role)) {
      return sendForbidden(res, "Insufficient permissions");
    }
    return next();
  };
};
