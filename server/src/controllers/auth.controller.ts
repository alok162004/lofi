import { Request, Response } from "express";
import prisma from "@/config/db";
import { sendSuccess, sendCreated, sendBadRequest, sendError } from "@/utils/response";
import { AuthRequest } from "@/middleware/auth.middleware";

export const register = async (req: Request, res: Response) => {
  try {
    const { supabaseUserId, name, email, businessName, gstNumber, phone } = req.body;

    if (!supabaseUserId || !name || !email || !businessName) {
      return sendBadRequest(res, "Missing required fields: supabaseUserId, name, email, businessName");
    }

    // Check if this user already has a business (prevent duplicate)
    const existing = await prisma.userBusiness.findFirst({
      where: { supabaseUserId },
    });
    if (existing) {
      return sendBadRequest(res, "Account already registered.");
    }

    // Create Business + UserBusiness in a transaction
    const result = await prisma.$transaction(async (tx) => {
      const business = await tx.business.create({
        data: { name: businessName, email, gstNumber: gstNumber || null, phone: phone || null },
      });

      const userBusiness = await tx.userBusiness.create({
        data: {
          supabaseUserId,
          businessId: business.id,
          name,
          email,
          role: "OWNER",
        },
      });

      return { business, userBusiness };
    });

    return sendCreated(res, result, "Account created successfully");
  } catch (err) {
    return sendError(res, "Registration failed", 500, err);
  }
};


export const login = async (_req: Request, res: Response) => {
  // Login is handled client-side via Supabase Auth SDK.
  // This endpoint is a no-op — the client authenticates directly with Supabase
  // and then sends the Supabase JWT in the Authorization header for API calls.
  return sendBadRequest(res, "Use Supabase Auth SDK to login. Pass the JWT token in API requests.");
};

export const logout = async (_req: Request, res: Response) => {
  return sendSuccess(res, null, "Logged out successfully");
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userBusiness = await prisma.userBusiness.findFirst({
      where: { supabaseUserId: req.supabaseUserId },
      include: { business: true },
    });

    return sendSuccess(res, userBusiness);
  } catch (err) {
    return sendError(res, "Failed to fetch user", 500, err);
  }
};

export const updateBusiness = async (req: AuthRequest, res: Response) => {
  try {
    const { name, gstNumber, phone, address, state, pincode, logo } = req.body;

    const updated = await prisma.business.update({
      where: { id: req.businessId! },
      data: {
        ...(name       !== undefined && { name }),
        ...(gstNumber  !== undefined && { gstNumber }),
        ...(phone      !== undefined && { phone }),
        ...(address    !== undefined && { address }),
        ...(state      !== undefined && { state }),
        ...(pincode    !== undefined && { pincode }),
        ...(logo       !== undefined && { logo }),
      },
    });

    return sendSuccess(res, updated, "Business profile updated");
  } catch (err) {
    return sendError(res, "Failed to update business profile", 500, err);
  }
};
