import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import prisma from "@/config/db";
import { sendSuccess, sendError } from "@/utils/response";

// ─── Get Business Settings ────────────────────────────────────────
export const getSettings = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    let settings = await prisma.businessSettings.findUnique({ where: { businessId: bid } });

    // Auto-create default settings if not yet set
    if (!settings) {
      settings = await prisma.businessSettings.create({
        data: { businessId: bid },
      });
    }
    return sendSuccess(res, settings);
  } catch (err) {
    return sendError(res, "Failed to fetch settings", 500, err);
  }
};

// ─── Update Business Settings ────────────────────────────────────
export const updateSettings = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const {
      invoiceTemplate,
      showBankDetails,
      showSignature,
      showTerms,
      termsText,
      footerText,
      dueDays,
      prefixInvoice,
      prefixQuotation,
      prefixDelivery,
      prefixSalesOrder,
      prefixPurchaseOrder,
      roundOff,
      currencySymbol,
    } = req.body;

    const settings = await prisma.businessSettings.upsert({
      where: { businessId: bid },
      create: {
        businessId: bid,
        ...(invoiceTemplate !== undefined && { invoiceTemplate }),
        ...(showBankDetails !== undefined && { showBankDetails }),
        ...(showSignature !== undefined && { showSignature }),
        ...(showTerms !== undefined && { showTerms }),
        ...(termsText !== undefined && { termsText }),
        ...(footerText !== undefined && { footerText }),
        ...(dueDays !== undefined && { dueDays: Number(dueDays) }),
        ...(prefixInvoice !== undefined && { prefixInvoice }),
        ...(prefixQuotation !== undefined && { prefixQuotation }),
        ...(prefixDelivery !== undefined && { prefixDelivery }),
        ...(prefixSalesOrder !== undefined && { prefixSalesOrder }),
        ...(prefixPurchaseOrder !== undefined && { prefixPurchaseOrder }),
        ...(roundOff !== undefined && { roundOff }),
        ...(currencySymbol !== undefined && { currencySymbol }),
      },
      update: {
        ...(invoiceTemplate !== undefined && { invoiceTemplate }),
        ...(showBankDetails !== undefined && { showBankDetails }),
        ...(showSignature !== undefined && { showSignature }),
        ...(showTerms !== undefined && { showTerms }),
        ...(termsText !== undefined && { termsText }),
        ...(footerText !== undefined && { footerText }),
        ...(dueDays !== undefined && { dueDays: Number(dueDays) }),
        ...(prefixInvoice !== undefined && { prefixInvoice }),
        ...(prefixQuotation !== undefined && { prefixQuotation }),
        ...(prefixDelivery !== undefined && { prefixDelivery }),
        ...(prefixSalesOrder !== undefined && { prefixSalesOrder }),
        ...(prefixPurchaseOrder !== undefined && { prefixPurchaseOrder }),
        ...(roundOff !== undefined && { roundOff }),
        ...(currencySymbol !== undefined && { currencySymbol }),
      },
    });
    return sendSuccess(res, settings, "Settings updated successfully");
  } catch (err) {
    return sendError(res, "Failed to update settings", 500, err);
  }
};

// ─── Get Team Members ────────────────────────────────────────────
export const getTeamMembers = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const members = await prisma.userBusiness.findMany({
      where: { businessId: bid },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return sendSuccess(res, members);
  } catch (err) {
    return sendError(res, "Failed to fetch team members", 500, err);
  }
};

// ─── Update Team Member Role ─────────────────────────────────────
export const updateMemberRole = async (req: AuthRequest, res: Response) => {
  try {
    const memberId = req.params.memberId as string;
    const { role } = req.body;
    const bid = req.businessId!;

    const validRoles = ["OWNER", "ADMIN", "STAFF", "VIEWER"];
    if (!validRoles.includes(role)) return sendError(res, "Invalid role", 400);

    const member = await prisma.userBusiness.findFirst({
      where: { id: memberId, businessId: bid },
    });
    if (!member) return sendError(res, "Member not found", 404);

    // Prevent demoting yourself if you're the only OWNER
    if (member.supabaseUserId === req.supabaseUserId && role !== "OWNER") {
      const ownerCount = await prisma.userBusiness.count({
        where: { businessId: bid, role: "OWNER" },
      });
      if (ownerCount <= 1) return sendError(res, "Cannot remove the last owner", 400);
    }

    const updated = await prisma.userBusiness.update({
      where: { id: memberId },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
    return sendSuccess(res, updated, "Role updated");
  } catch (err) {
    return sendError(res, "Failed to update role", 500, err);
  }
};

// ─── Remove Team Member ──────────────────────────────────────────
export const removeMember = async (req: AuthRequest, res: Response) => {
  try {
    const memberId = req.params.memberId as string;
    const bid = req.businessId!;

    const member = await prisma.userBusiness.findFirst({
      where: { id: memberId, businessId: bid },
    });
    if (!member) return sendError(res, "Member not found", 404);

    // Can't remove yourself
    if (member.supabaseUserId === req.supabaseUserId) {
      return sendError(res, "You cannot remove yourself", 400);
    }

    await prisma.userBusiness.delete({ where: { id: memberId } });
    return sendSuccess(res, null, "Member removed");
  } catch (err) {
    return sendError(res, "Failed to remove member", 500, err);
  }
};
