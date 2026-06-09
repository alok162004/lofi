import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import prisma from "@/config/db";
import { sendSuccess, sendError } from "@/utils/response";

// ─── Get Overdue Invoices for Reminder ──────────────────────────
export const getOverdueReminders = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const today = new Date();

    const overdueInvoices = await prisma.invoice.findMany({
      where: {
        businessId: bid,
        type: "SALE",
        status: { in: ["SENT", "PARTIALLY_PAID", "OVERDUE"] },
        dueDate: { lt: today },
      },
      include: {
        party: {
          select: { id: true, name: true, phone: true, email: true, companyName: true },
        },
      },
      orderBy: { dueDate: "asc" },
    });

    // Group by party
    const partyMap: Record<
      string,
      {
        party: { id: string; name: string; phone: string | null; email: string | null; companyName: string | null };
        invoices: typeof overdueInvoices;
        totalDue: number;
        maxDaysOverdue: number;
      }
    > = {};

    for (const inv of overdueInvoices) {
      const pid = inv.party.id;
      const daysOverdue = Math.floor((today.getTime() - new Date(inv.dueDate!).getTime()) / 86_400_000);
      if (!partyMap[pid]) {
        partyMap[pid] = { party: inv.party, invoices: [], totalDue: 0, maxDaysOverdue: 0 };
      }
      partyMap[pid].invoices.push(inv);
      partyMap[pid].totalDue += inv.grandTotal;
      partyMap[pid].maxDaysOverdue = Math.max(partyMap[pid].maxDaysOverdue, daysOverdue);
    }

    const grouped = Object.values(partyMap).sort((a, b) => b.maxDaysOverdue - a.maxDaysOverdue);

    return sendSuccess(res, {
      totalOverdue: overdueInvoices.reduce((s, i) => s + i.grandTotal, 0),
      count: overdueInvoices.length,
      partyCount: grouped.length,
      grouped,
    });
  } catch (err) {
    return sendError(res, "Failed to fetch overdue reminders", 500, err);
  }
};

// ─── Mark Reminder Sent (log only, no 3rd-party integration yet) ──
export const markReminderSent = async (req: AuthRequest, res: Response) => {
  try {
    const { invoiceId, channel } = req.body as { invoiceId: string; channel: "WHATSAPP" | "EMAIL" | "SMS" };
    const bid = req.businessId!;

    // Verify invoice belongs to business
    const invoice = await prisma.invoice.findFirst({
      where: { id: invoiceId, businessId: bid },
      include: { party: { select: { name: true, phone: true, email: true } } },
    });
    if (!invoice) return sendError(res, "Invoice not found", 404);

    // If status is still SENT, mark as OVERDUE
    if (invoice.status === "SENT") {
      await prisma.invoice.update({
        where: { id: invoiceId },
        data: { status: "OVERDUE" },
      });
    }

    return sendSuccess(res, {
      message: `Reminder logged via ${channel}`,
      invoiceId,
      party: invoice.party,
      channel,
      sentAt: new Date().toISOString(),
    });
  } catch (err) {
    return sendError(res, "Failed to mark reminder", 500, err);
  }
};

// ─── Get All Reminders Summary (stats for dashboard) ────────────
export const getReminderStats = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const today = new Date();

    const [overdue, dueSoon] = await Promise.all([
      prisma.invoice.aggregate({
        where: { businessId: bid, type: "SALE", status: { in: ["SENT", "PARTIALLY_PAID", "OVERDUE"] }, dueDate: { lt: today } },
        _sum: { grandTotal: true },
        _count: true,
      }),
      prisma.invoice.aggregate({
        where: {
          businessId: bid,
          type: "SALE",
          status: { in: ["SENT", "PARTIALLY_PAID"] },
          dueDate: {
            gte: today,
            lte: new Date(today.getTime() + 7 * 86_400_000),
          },
        },
        _sum: { grandTotal: true },
        _count: true,
      }),
    ]);

    return sendSuccess(res, {
      overdue: { count: overdue._count, amount: overdue._sum.grandTotal ?? 0 },
      dueSoon: { count: dueSoon._count, amount: dueSoon._sum.grandTotal ?? 0 },
    });
  } catch (err) {
    return sendError(res, "Failed to fetch reminder stats", 500, err);
  }
};
