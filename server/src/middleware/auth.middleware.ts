import { Request, Response, NextFunction } from "express";
import { createClient } from "@supabase/supabase-js";
import { env } from "@/config/env";
import prisma from "@/config/db";
import { sendUnauthorized, sendForbidden } from "@/utils/response";

const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

export interface AuthRequest extends Request {
  supabaseUserId?: string;
  businessId?: string;
  userBusinessId?: string;
  role?: string;
}

/**
 * Validates the Supabase JWT from Authorization header
 * Attaches supabaseUserId, businessId, userBusinessId, role to request
 */
export const authenticate = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    return sendUnauthorized(res, "Missing or invalid authorization header");
  }

  const token = authHeader.split(" ")[1];

  const { data: { user }, error } = await supabase.auth.getUser(token);

  if (error || !user) {
    return sendUnauthorized(res, "Invalid or expired token");
  }

  const userBusiness = await prisma.userBusiness.findFirst({
    where: { supabaseUserId: user.id },
  });

  if (!userBusiness) {
    return sendForbidden(res, "No business linked to this account");
  }

  req.supabaseUserId = user.id;
  req.businessId = userBusiness.businessId;
  req.userBusinessId = userBusiness.id;
  req.role = userBusiness.role;

  return next();
};

/**
 * Role-based access control guard
 * Usage: router.post("/", authenticate, requireRole("OWNER", "ADMIN"), createItem)
 */
export const requireRole = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.role || !allowedRoles.includes(req.role)) {
      return sendForbidden(res, `Access denied. Required roles: ${allowedRoles.join(", ")}`);
    }
    return next();
  };
};
