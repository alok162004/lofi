import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import prisma from "@/config/db";
import { sendSuccess, sendError } from "@/utils/response";
import {
  exportInvoicesToExcel,
  exportItemsToExcel,
  exportGstr1ToExcel,
  exportPLToExcel,
} from "@/services/excel.service";

// ─── Helpers ────────────────────────────────────────────────────
const getDateRange = (req: AuthRequest) => {
  const { from, to } = req.query as Record<string, string>;
  const start = from ? new Date(from) : new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const end   = to   ? new Date(to)   : new Date();
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

// ─── 1. Sales Summary (existing, improved) ──────────────────────
export const getSalesSummary = async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = getDateRange(req);
    const invoices = await prisma.invoice.findMany({
      where: {
        businessId: req.businessId!,
        type: "SALE",
        invoiceDate: { gte: start, lte: end },
      },
      select: {
        id: true,
        invoiceNumber: true,
        invoiceDate: true,
        status: true,
        subtotal: true,
        totalGst: true,
        totalDiscount: true,
        grandTotal: true,
        party: { select: { name: true, gstNumber: true } },
      },
      orderBy: { invoiceDate: "desc" },
    });

    const totalRevenue   = invoices.reduce((s, i) => s + i.grandTotal, 0);
    const totalGst       = invoices.reduce((s, i) => s + i.totalGst, 0);
    const totalDiscount  = invoices.reduce((s, i) => s + i.totalDiscount, 0);
    const totalTaxable   = invoices.reduce((s, i) => s + i.subtotal, 0);

    return sendSuccess(res, {
      summary: { totalRevenue, totalGst, totalDiscount, totalTaxable, count: invoices.length },
      invoices,
    });
  } catch (err) {
    return sendError(res, "Failed to fetch sales summary", 500, err);
  }
};

// ─── 2. Item Report (existing) ──────────────────────────────────
export const getItemReport = async (req: AuthRequest, res: Response) => {
  try {
    const items = await prisma.item.findMany({
      where: { businessId: req.businessId! },
      include: { productItems: true, priceAdjustments: true },
    });
    return sendSuccess(res, items);
  } catch (err) {
    return sendError(res, "Failed to fetch item report", 500, err);
  }
};

// ─── 3. Party Ledger (existing) ─────────────────────────────────
export const getPartyLedger = async (req: AuthRequest, res: Response) => {
  try {
    const party = await prisma.party.findFirst({
      where: { id: req.params.partyId as string, businessId: req.businessId! },
      include: { invoices: { include: { lineItems: true } } },
    });
    return sendSuccess(res, party);
  } catch (err) {
    return sendError(res, "Failed to fetch party ledger", 500, err);
  }
};

// ─── 4. GSTR-1 Report ───────────────────────────────────────────
export const getGstr1 = async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = getDateRange(req);

    const saleInvoices = await prisma.invoice.findMany({
      where: {
        businessId: req.businessId!,
        type: "SALE",
        status: { not: "CANCELLED" },
        invoiceDate: { gte: start, lte: end },
      },
      include: {
        party: true,
        lineItems: { include: { item: true } },
      },
    });

    // B2B: parties with GSTIN
    const b2b = saleInvoices
      .filter((inv) => inv.party.gstNumber)
      .map((inv) => ({
        gstin:   inv.party.gstNumber,
        name:    inv.party.name,
        invNo:   inv.invoiceNumber,
        invDate: inv.invoiceDate,
        invVal:  inv.grandTotal,
        taxable: inv.subtotal,
        igst:    inv.lineItems.reduce((s, li) => s + li.igst, 0),
        cgst:    inv.lineItems.reduce((s, li) => s + li.cgst, 0),
        sgst:    inv.lineItems.reduce((s, li) => s + li.sgst, 0),
      }));

    // B2C: parties without GSTIN — grouped by GST rate
    const b2cRateMap: Record<string, { gstRate: number; taxable: number; igst: number; cgst: number; sgst: number }> = {};
    saleInvoices
      .filter((inv) => !inv.party.gstNumber)
      .forEach((inv) => {
        inv.lineItems.forEach((li) => {
          const key = String(li.gstRate);
          if (!b2cRateMap[key]) {
            b2cRateMap[key] = { gstRate: li.gstRate, taxable: 0, igst: 0, cgst: 0, sgst: 0 };
          }
          b2cRateMap[key].taxable += li.price * li.quantity;
          b2cRateMap[key].igst += li.igst;
          b2cRateMap[key].cgst += li.cgst;
          b2cRateMap[key].sgst += li.sgst;
        });
      });
    const b2c = Object.values(b2cRateMap);

    // HSN-wise summary
    const hsnMap: Record<string, { hsn: string; desc: string; uom: string; qty: number; taxable: number; igst: number; cgst: number; sgst: number }> = {};
    saleInvoices.forEach((inv) => {
      inv.lineItems.forEach((li) => {
        const hsn = li.item?.hsnCode || "NA";
        if (!hsnMap[hsn]) {
          hsnMap[hsn] = { hsn, desc: li.name, uom: li.unit, qty: 0, taxable: 0, igst: 0, cgst: 0, sgst: 0 };
        }
        hsnMap[hsn].qty     += li.quantity;
        hsnMap[hsn].taxable += li.price * li.quantity;
        hsnMap[hsn].igst    += li.igst;
        hsnMap[hsn].cgst    += li.cgst;
        hsnMap[hsn].sgst    += li.sgst;
      });
    });
    const hsnSummary = Object.values(hsnMap);

    // Grand totals
    const totals = {
      taxableValue: b2b.reduce((s, r) => s + r.taxable, 0) + b2c.reduce((s, r) => s + r.taxable, 0),
      igst: b2b.reduce((s, r) => s + r.igst, 0) + b2c.reduce((s, r) => s + r.igst, 0),
      cgst: b2b.reduce((s, r) => s + r.cgst, 0) + b2c.reduce((s, r) => s + r.cgst, 0),
      sgst: b2b.reduce((s, r) => s + r.sgst, 0) + b2c.reduce((s, r) => s + r.sgst, 0),
    };

    const period = `${start.toLocaleDateString("en-IN")} – ${end.toLocaleDateString("en-IN")}`;

    return sendSuccess(res, { period, totals, b2b, b2c, hsnSummary });
  } catch (err) {
    return sendError(res, "Failed to generate GSTR-1", 500, err);
  }
};

// ─── 5. Profit & Loss ───────────────────────────────────────────
export const getProfitLoss = async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = getDateRange(req);
    const bid = req.businessId!;

    // Revenue from SALE invoices
    const sales = await prisma.invoice.aggregate({
      where: { businessId: bid, type: "SALE", status: { not: "CANCELLED" }, invoiceDate: { gte: start, lte: end } },
      _sum: { grandTotal: true, subtotal: true },
    });

    // Cost from PURCHASE invoices
    const purchases = await prisma.invoice.aggregate({
      where: { businessId: bid, type: "PURCHASE", status: { not: "CANCELLED" }, invoiceDate: { gte: start, lte: end } },
      _sum: { grandTotal: true },
    });

    // Expenses (if Expense model exists)
    let expenseBreakdown: { category: string; total: number }[] = [];
    let totalExpenses = 0;
    try {
      const expenses = await prisma.expense.groupBy({
        by: ["category"],
        where: { businessId: bid, expenseDate: { gte: start, lte: end } },
        _sum: { amount: true },
      });
      expenseBreakdown = expenses.map((e) => ({ category: e.category, total: e._sum.amount || 0 }));
      totalExpenses = expenseBreakdown.reduce((s, e) => s + e.total, 0);
    } catch {
      // Skip gracefully
    }

    const revenue     = sales._sum.grandTotal || 0;
    const cogs        = purchases._sum.grandTotal || 0;
    const grossProfit = revenue - cogs;
    const netProfit   = grossProfit - totalExpenses;
    const period      = `${start.toLocaleDateString("en-IN")} – ${end.toLocaleDateString("en-IN")}`;

    return sendSuccess(res, {
      period,
      revenue,
      cogs,
      grossProfit,
      expenses: totalExpenses,
      expenseBreakdown,
      netProfit,
      margin: revenue > 0 ? ((netProfit / revenue) * 100).toFixed(2) : "0.00",
    });
  } catch (err) {
    return sendError(res, "Failed to generate P&L", 500, err);
  }
};

// ─── 6. Aging Report (Outstanding Receivables) ──────────────────
export const getAgingReport = async (req: AuthRequest, res: Response) => {
  try {
    const today = new Date();
    const openInvoices = await prisma.invoice.findMany({
      where: {
        businessId: req.businessId!,
        type: "SALE",
        status: { in: ["SENT", "PARTIALLY_PAID", "OVERDUE"] },
      },
      include: { party: { select: { name: true, phone: true, email: true } } },
    });

    const buckets = { current: [] as any[], d30: [] as any[], d60: [] as any[], d90: [] as any[], over90: [] as any[] };

    openInvoices.forEach((inv) => {
      const daysOverdue = inv.dueDate
        ? Math.floor((today.getTime() - new Date(inv.dueDate).getTime()) / 86_400_000)
        : 0;
      const row = { ...inv, daysOverdue };
      if (daysOverdue <= 0)  buckets.current.push(row);
      else if (daysOverdue <= 30) buckets.d30.push(row);
      else if (daysOverdue <= 60) buckets.d60.push(row);
      else if (daysOverdue <= 90) buckets.d90.push(row);
      else buckets.over90.push(row);
    });

    const sumBucket = (b: any[]) => b.reduce((s, i) => s + i.grandTotal, 0);
    const summary = {
      current: { count: buckets.current.length, amount: sumBucket(buckets.current) },
      "1-30":  { count: buckets.d30.length,     amount: sumBucket(buckets.d30)     },
      "31-60": { count: buckets.d60.length,     amount: sumBucket(buckets.d60)     },
      "61-90": { count: buckets.d90.length,     amount: sumBucket(buckets.d90)     },
      "90+":   { count: buckets.over90.length,  amount: sumBucket(buckets.over90)  },
    };

    return sendSuccess(res, { summary, buckets });
  } catch (err) {
    return sendError(res, "Failed to generate aging report", 500, err);
  }
};

// ─── 7. Purchase Register ───────────────────────────────────────
export const getPurchaseRegister = async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = getDateRange(req);
    const purchases = await prisma.invoice.findMany({
      where: {
        businessId: req.businessId!,
        type: "PURCHASE",
        invoiceDate: { gte: start, lte: end },
      },
      include: {
        party: { select: { name: true, gstNumber: true } },
        lineItems: { include: { item: { select: { hsnCode: true, name: true } } } },
      },
      orderBy: { invoiceDate: "desc" },
    });

    const totals = {
      totalPurchases: purchases.reduce((s, p) => s + p.grandTotal, 0),
      totalGst:       purchases.reduce((s, p) => s + p.totalGst, 0),
      totalTaxable:   purchases.reduce((s, p) => s + p.subtotal, 0),
      count:          purchases.length,
    };

    return sendSuccess(res, { totals, purchases });
  } catch (err) {
    return sendError(res, "Failed to fetch purchase register", 500, err);
  }
};

// ─── 8. Excel Export Routes ──────────────────────────────────────
export const exportInvoices = async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = getDateRange(req);
    const type = (req.query.type as string) || undefined;
    const invoices = await prisma.invoice.findMany({
      where: {
        businessId: req.businessId!,
        ...(type ? { type: type as any } : {}),
        invoiceDate: { gte: start, lte: end },
      },
      include: { party: true },
      orderBy: { invoiceDate: "desc" },
    });
    const buffer = await exportInvoicesToExcel(invoices);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="invoices-${Date.now()}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return sendError(res, "Failed to export invoices", 500, err);
  }
};

export const exportItems = async (req: AuthRequest, res: Response) => {
  try {
    const items = await prisma.item.findMany({ where: { businessId: req.businessId! } });
    const buffer = await exportItemsToExcel(items);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="inventory-${Date.now()}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return sendError(res, "Failed to export items", 500, err);
  }
};

export const exportGstr1 = async (req: AuthRequest, res: Response) => {
  try {
    // Re-use GSTR-1 logic to get data
    const { start, end } = getDateRange(req);
    const period = `${start.toLocaleDateString("en-IN")} – ${end.toLocaleDateString("en-IN")}`;

    const saleInvoices = await prisma.invoice.findMany({
      where: { businessId: req.businessId!, type: "SALE", status: { not: "CANCELLED" }, invoiceDate: { gte: start, lte: end } },
      include: { party: true, lineItems: { include: { item: true } } },
    });

    const b2b = saleInvoices.filter((i) => i.party.gstNumber).map((inv) => ({
      gstin: inv.party.gstNumber, name: inv.party.name, invNo: inv.invoiceNumber,
      invDate: inv.invoiceDate, invVal: inv.grandTotal, taxable: inv.subtotal,
      igst: inv.lineItems.reduce((s, li) => s + li.igst, 0),
      cgst: inv.lineItems.reduce((s, li) => s + li.cgst, 0),
      sgst: inv.lineItems.reduce((s, li) => s + li.sgst, 0),
    }));

    const b2cMap: Record<string, any> = {};
    saleInvoices.filter((i) => !i.party.gstNumber).forEach((inv) => {
      inv.lineItems.forEach((li) => {
        const k = String(li.gstRate);
        if (!b2cMap[k]) b2cMap[k] = { gstRate: li.gstRate, taxable: 0, igst: 0, cgst: 0, sgst: 0 };
        b2cMap[k].taxable += li.price * li.quantity;
        b2cMap[k].igst += li.igst; b2cMap[k].cgst += li.cgst; b2cMap[k].sgst += li.sgst;
      });
    });

    const hsnMap: Record<string, any> = {};
    saleInvoices.forEach((inv) => {
      inv.lineItems.forEach((li) => {
        const hsn = li.item?.hsnCode || "NA";
        if (!hsnMap[hsn]) hsnMap[hsn] = { hsn, desc: li.name, uom: li.unit, qty: 0, taxable: 0, igst: 0, cgst: 0, sgst: 0 };
        hsnMap[hsn].qty += li.quantity; hsnMap[hsn].taxable += li.price * li.quantity;
        hsnMap[hsn].igst += li.igst; hsnMap[hsn].cgst += li.cgst; hsnMap[hsn].sgst += li.sgst;
      });
    });

    const buffer = await exportGstr1ToExcel({ b2b, b2c: Object.values(b2cMap), hsnSummary: Object.values(hsnMap), period });
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="GSTR1-${period.replace(/[^a-zA-Z0-9]/g, "_")}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return sendError(res, "Failed to export GSTR-1", 500, err);
  }
};

// ─── 9. GSTR-3B Report ───────────────────────────────────────────
export const getGstr3b = async (req: AuthRequest, res: Response) => {
  try {
    const { start, end } = getDateRange(req);
    const bid = req.businessId!;

    // Outward supplies (sales)
    const saleInvoices = await prisma.invoice.findMany({
      where: { businessId: bid, type: "SALE", status: { not: "CANCELLED" }, invoiceDate: { gte: start, lte: end } },
      include: { lineItems: true, party: { select: { gstNumber: true } } },
    });

    // ITC from purchase invoices
    const purchaseInvoices = await prisma.invoice.findMany({
      where: { businessId: bid, type: "PURCHASE", status: { not: "CANCELLED" }, invoiceDate: { gte: start, lte: end } },
      include: { lineItems: true },
    });

    // 3.1 Outward taxable supplies
    let taxableB2B = 0, taxableB2C = 0;
    let igstLiability = 0, cgstLiability = 0, sgstLiability = 0;

    saleInvoices.forEach((inv) => {
      inv.lineItems.forEach((li) => {
        const taxable = li.price * li.quantity;
        if (inv.party.gstNumber) taxableB2B += taxable;
        else taxableB2C += taxable;
        igstLiability += li.igst;
        cgstLiability += li.cgst;
        sgstLiability += li.sgst;
      });
    });

    // 4. ITC Available from purchases
    let itcIgst = 0, itcCgst = 0, itcSgst = 0;
    purchaseInvoices.forEach((inv) => {
      inv.lineItems.forEach((li) => {
        itcIgst += li.igst;
        itcCgst += li.cgst;
        itcSgst += li.sgst;
      });
    });

    const totalLiability = igstLiability + cgstLiability + sgstLiability;
    const totalITC = itcIgst + itcCgst + itcSgst;
    const netTaxPayable = Math.max(0, totalLiability - totalITC);

    const period = `${start.toLocaleDateString("en-IN")} – ${end.toLocaleDateString("en-IN")}`;

    return sendSuccess(res, {
      period,
      outward: {
        taxableB2B, taxableB2C,
        totalTaxable: taxableB2B + taxableB2C,
        igst: igstLiability, cgst: cgstLiability, sgst: sgstLiability,
        totalGst: totalLiability,
      },
      itc: {
        igst: itcIgst, cgst: itcCgst, sgst: itcSgst,
        totalITC,
      },
      netTaxPayable,
      summary: { totalLiability, totalITC, netTaxPayable },
    });
  } catch (err) {
    return sendError(res, "Failed to generate GSTR-3B", 500, err);
  }
};

// ─── 10. Balance Sheet ───────────────────────────────────────────
export const getBalanceSheet = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const asOf = req.query.asOf ? new Date(req.query.asOf as string) : new Date();
    asOf.setHours(23, 59, 59, 999);

    // Assets: Bank / Cash balances
    const bankAccounts = await prisma.bankAccount.findMany({
      where: { businessId: bid },
      select: { accountName: true, accountType: true, currentBalance: true },
    });
    const totalCashBank = bankAccounts.reduce((s, a) => s + a.currentBalance, 0);

    // Assets: Inventory value (stock × salePrice)
    const items = await prisma.item.findMany({
      where: { businessId: bid, itemType: "PRODUCT" },
      select: { name: true, currentStock: true, salePrice: true },
    });
    const stockValue = items.reduce((s, i) => s + i.currentStock * i.salePrice, 0);

    // Assets: Receivables (SALE invoices outstanding)
    const receivablesAgg = await prisma.invoice.aggregate({
      where: { businessId: bid, type: "SALE", status: { in: ["SENT", "PARTIALLY_PAID", "OVERDUE"] }, invoiceDate: { lte: asOf } },
      _sum: { grandTotal: true },
    });
    const receivables = receivablesAgg._sum.grandTotal ?? 0;

    // Liabilities: Payables (PURCHASE invoices outstanding)
    const payablesAgg = await prisma.invoice.aggregate({
      where: { businessId: bid, type: "PURCHASE", status: { in: ["SENT", "PARTIALLY_PAID", "OVERDUE"] }, invoiceDate: { lte: asOf } },
      _sum: { grandTotal: true },
    });
    const payables = payablesAgg._sum.grandTotal ?? 0;

    // Equity: Net Profit from P&L (reuse logic)
    const salesAgg = await prisma.invoice.aggregate({
      where: { businessId: bid, type: "SALE", status: { not: "CANCELLED" }, invoiceDate: { lte: asOf } },
      _sum: { grandTotal: true },
    });
    const purchaseAgg = await prisma.invoice.aggregate({
      where: { businessId: bid, type: "PURCHASE", status: { not: "CANCELLED" }, invoiceDate: { lte: asOf } },
      _sum: { grandTotal: true },
    });
    const expenseAgg = await prisma.expense.aggregate({
      where: { businessId: bid, expenseDate: { lte: asOf } },
      _sum: { amount: true },
    });
    const revenue = salesAgg._sum.grandTotal ?? 0;
    const cogs = purchaseAgg._sum.grandTotal ?? 0;
    const expenses = expenseAgg._sum.amount ?? 0;
    const retainedEarnings = revenue - cogs - expenses;

    const totalAssets = totalCashBank + stockValue + receivables;
    const totalLiabilities = payables;
    const equity = totalAssets - totalLiabilities;

    return sendSuccess(res, {
      asOf: asOf.toLocaleDateString("en-IN"),
      assets: {
        cashAndBank: totalCashBank,
        bankAccounts: bankAccounts.map((a) => ({ name: a.accountName, type: a.accountType, balance: a.currentBalance })),
        stockValue,
        receivables,
        total: totalAssets,
      },
      liabilities: {
        payables,
        total: totalLiabilities,
      },
      equity: {
        retainedEarnings,
        total: equity,
      },
    });
  } catch (err) {
    return sendError(res, "Failed to generate Balance Sheet", 500, err);
  }
};

// ─── 11. Day Book ─────────────────────────────────────────────────
export const getDayBook = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const dateStr = req.query.date as string;
    const day = dateStr ? new Date(dateStr) : new Date();
    const start = new Date(day);
    start.setHours(0, 0, 0, 0);
    const end = new Date(day);
    end.setHours(23, 59, 59, 999);

    const [invoices, expenses, bankTxns] = await Promise.all([
      prisma.invoice.findMany({
        where: { businessId: bid, invoiceDate: { gte: start, lte: end } },
        include: { party: { select: { name: true } } },
        orderBy: { invoiceDate: "asc" },
      }),
      prisma.expense.findMany({
        where: { businessId: bid, expenseDate: { gte: start, lte: end } },
        orderBy: { expenseDate: "asc" },
      }),
      prisma.bankTransaction.findMany({
        where: { account: { businessId: bid }, txnDate: { gte: start, lte: end } },
        include: { account: { select: { accountName: true, accountType: true } } },
        orderBy: { txnDate: "asc" },
      }),
    ]);

    const totalInflows = invoices
      .filter((i) => i.type === "SALE" && i.status !== "CANCELLED")
      .reduce((s, i) => s + i.grandTotal, 0);
    const totalOutflows = invoices
      .filter((i) => i.type === "PURCHASE" && i.status !== "CANCELLED")
      .reduce((s, i) => s + i.grandTotal, 0) + expenses.reduce((s, e) => s + e.amount, 0);

    return sendSuccess(res, {
      date: day.toLocaleDateString("en-IN"),
      summary: { totalInflows, totalOutflows, net: totalInflows - totalOutflows },
      invoices: invoices.map((inv) => ({
        id: inv.id,
        number: inv.invoiceNumber,
        party: inv.party?.name,
        type: inv.type,
        status: inv.status,
        amount: inv.grandTotal,
        time: inv.invoiceDate,
      })),
      expenses: expenses.map((e) => ({
        id: e.id,
        code: e.expenseCode,
        category: e.category,
        description: e.description,
        amount: e.amount,
        paymentMode: e.paymentMode,
        time: e.expenseDate,
      })),
      bankTransactions: bankTxns.map((t) => ({
        id: t.id,
        account: t.account.accountName,
        type: t.type,
        amount: t.amount,
        description: t.description,
        reference: t.reference,
        time: t.txnDate,
      })),
    });
  } catch (err) {
    return sendError(res, "Failed to generate Day Book", 500, err);
  }
};
