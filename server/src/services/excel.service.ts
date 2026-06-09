/**
 * Excel Export Service — Neb.ai
 * Uses exceljs (already installed) to generate styled .xlsx reports.
 */

import ExcelJS from "exceljs";

// ─── Helpers ────────────────────────────────────────────────────
const BRAND_DARK = "FF0B0A16";
const BRAND_GREEN = "FF7C3AED";
const HEADER_FONT = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
const HEADER_FILL: ExcelJS.Fill = {
  type: "pattern",
  pattern: "solid",
  fgColor: { argb: BRAND_DARK },
};

const applyHeaderRow = (row: ExcelJS.Row) => {
  row.eachCell((cell) => {
    cell.font = HEADER_FONT;
    cell.fill = HEADER_FILL;
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = {
      bottom: { style: "thin", color: { argb: BRAND_GREEN } },
    };
  });
  row.height = 22;
};

const currencyFmt = '"₹"#,##0.00';

// ─── Invoice Export ──────────────────────────────────────────────
export const exportInvoicesToExcel = async (invoices: any[]): Promise<Buffer> => {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Neb.ai";
  wb.created = new Date();

  const ws = wb.addWorksheet("Invoices", {
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true },
  });

  ws.columns = [
    { key: "num",      header: "Invoice #",     width: 18 },
    { key: "date",     header: "Date",           width: 14 },
    { key: "due",      header: "Due Date",       width: 14 },
    { key: "party",    header: "Party",          width: 24 },
    { key: "gstin",    header: "Party GSTIN",    width: 20 },
    { key: "type",     header: "Type",           width: 12 },
    { key: "status",   header: "Status",         width: 14 },
    { key: "subtotal", header: "Subtotal (₹)",   width: 16 },
    { key: "gst",      header: "GST (₹)",        width: 14 },
    { key: "discount", header: "Discount (₹)",   width: 14 },
    { key: "total",    header: "Grand Total (₹)", width: 18 },
  ];

  applyHeaderRow(ws.getRow(1));

  invoices.forEach((inv, idx) => {
    const row = ws.addRow({
      num:      inv.invoiceNumber,
      date:     inv.invoiceDate ? new Date(inv.invoiceDate).toLocaleDateString("en-IN") : "",
      due:      inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-IN") : "",
      party:    inv.party?.name || "",
      gstin:    inv.party?.gstNumber || "",
      type:     inv.type,
      status:   inv.status,
      subtotal: inv.subtotal,
      gst:      inv.totalGst,
      discount: inv.totalDiscount,
      total:    inv.grandTotal,
    });

    // Alternate row shading
    if (idx % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8F9FA" } };
      });
    }

    // Format currency columns
    ["subtotal", "gst", "discount", "total"].forEach((key) => {
      const cell = row.getCell(key);
      cell.numFmt = currencyFmt;
    });
  });

  // Totals row
  const totRow = ws.addRow({
    num: "TOTAL",
    subtotal: invoices.reduce((s, i) => s + (i.subtotal || 0), 0),
    gst:      invoices.reduce((s, i) => s + (i.totalGst || 0), 0),
    discount: invoices.reduce((s, i) => s + (i.totalDiscount || 0), 0),
    total:    invoices.reduce((s, i) => s + (i.grandTotal || 0), 0),
  });
  totRow.font = { bold: true };
  totRow.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF5F3FF" } };
  ["subtotal", "gst", "discount", "total"].forEach((key) => {
    totRow.getCell(key).numFmt = currencyFmt;
  });

  return wb.xlsx.writeBuffer() as unknown as Promise<Buffer>;
};

// ─── Items / Inventory Export ────────────────────────────────────
export const exportItemsToExcel = async (items: any[]): Promise<Buffer> => {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Neb.ai";
  const ws = wb.addWorksheet("Inventory");

  ws.columns = [
    { key: "code",     header: "Item Code",       width: 14 },
    { key: "name",     header: "Name",             width: 28 },
    { key: "hsn",      header: "HSN/SAC",          width: 14 },
    { key: "unit",     header: "Unit",             width: 10 },
    { key: "price",    header: "Base Price (₹)",   width: 16 },
    { key: "gst",      header: "GST Rate (%)",     width: 14 },
    { key: "stock",    header: "Current Stock",    width: 16 },
    { key: "low",      header: "Low Stock Alert",  width: 16 },
    { key: "status",   header: "Stock Status",     width: 14 },
  ];

  applyHeaderRow(ws.getRow(1));

  items.forEach((item, idx) => {
    const isLow = item.currentStock <= item.lowStockAlert;
    const row = ws.addRow({
      code:  item.itemCode,
      name:  item.name,
      hsn:   item.hsnCode || "",
      unit:  item.unit,
      price: item.basePrice,
      gst:   item.gstRate,
      stock: item.currentStock,
      low:   item.lowStockAlert,
      status: isLow ? "⚠ LOW" : "OK",
    });

    if (idx % 2 === 1) {
      row.eachCell((cell) => {
        cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF8F9FA" } };
      });
    }

    row.getCell("price").numFmt = currencyFmt;

    if (isLow) {
      row.getCell("status").font = { bold: true, color: { argb: "FFD97706" } };
      row.getCell("stock").font = { bold: true, color: { argb: "FFD97706" } };
    }
  });

  return wb.xlsx.writeBuffer() as unknown as Promise<Buffer>;
};

// ─── GSTR-1 Export ───────────────────────────────────────────────
export const exportGstr1ToExcel = async (gstr1Data: {
  b2b: any[];
  b2c: any[];
  hsnSummary: any[];
  period: string;
}): Promise<Buffer> => {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Neb.ai";

  // Sheet 1: B2B Invoices
  const b2bWs = wb.addWorksheet("B2B Invoices");
  b2bWs.columns = [
    { key: "gstin",    header: "Receiver GSTIN",   width: 20 },
    { key: "name",     header: "Receiver Name",    width: 26 },
    { key: "invNo",    header: "Invoice No",       width: 18 },
    { key: "invDate",  header: "Invoice Date",     width: 14 },
    { key: "invVal",   header: "Invoice Value",    width: 16 },
    { key: "taxable",  header: "Taxable Value",    width: 16 },
    { key: "igst",     header: "IGST",             width: 12 },
    { key: "cgst",     header: "CGST",             width: 12 },
    { key: "sgst",     header: "SGST",             width: 12 },
  ];
  applyHeaderRow(b2bWs.getRow(1));
  gstr1Data.b2b.forEach((row) => {
    b2bWs.addRow(row);
  });

  // Sheet 2: B2C Summary
  const b2cWs = wb.addWorksheet("B2C Summary");
  b2cWs.columns = [
    { key: "gstRate",  header: "GST Rate (%)", width: 14 },
    { key: "taxable",  header: "Taxable Value", width: 18 },
    { key: "igst",     header: "IGST",          width: 14 },
    { key: "cgst",     header: "CGST",          width: 14 },
    { key: "sgst",     header: "SGST",          width: 14 },
  ];
  applyHeaderRow(b2cWs.getRow(1));
  gstr1Data.b2c.forEach((row) => b2cWs.addRow(row));

  // Sheet 3: HSN-wise Summary
  const hsnWs = wb.addWorksheet("HSN Summary");
  hsnWs.columns = [
    { key: "hsn",      header: "HSN/SAC",        width: 14 },
    { key: "desc",     header: "Description",    width: 28 },
    { key: "uom",      header: "UOM",            width: 10 },
    { key: "qty",      header: "Total Qty",      width: 14 },
    { key: "taxable",  header: "Taxable Value",  width: 18 },
    { key: "igst",     header: "IGST",           width: 12 },
    { key: "cgst",     header: "CGST",           width: 12 },
    { key: "sgst",     header: "SGST",           width: 12 },
  ];
  applyHeaderRow(hsnWs.getRow(1));
  gstr1Data.hsnSummary.forEach((row) => hsnWs.addRow(row));

  return wb.xlsx.writeBuffer() as unknown as Promise<Buffer>;
};

// ─── P&L Summary Export ──────────────────────────────────────────
export const exportPLToExcel = async (plData: {
  revenue: number;
  cogs: number;
  expenses: number;
  grossProfit: number;
  netProfit: number;
  period: string;
  revenueBreakdown: any[];
  expenseBreakdown: any[];
}): Promise<Buffer> => {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Neb.ai";

  const ws = wb.addWorksheet("Profit & Loss");
  ws.getColumn("A").width = 32;
  ws.getColumn("B").width = 20;

  const addSection = (label: string) => {
    const row = ws.addRow([label]);
    row.font = { bold: true, color: { argb: BRAND_DARK }, size: 12 };
    row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF5F3FF" } };
    row.height = 20;
  };

  const addLine = (label: string, value: number, highlight = false) => {
    const row = ws.addRow([label, value]);
    row.getCell("B").numFmt = currencyFmt;
    if (highlight) row.font = { bold: true };
  };

  ws.addRow([`Profit & Loss Statement — ${plData.period}`]).font = {
    bold: true, size: 14, color: { argb: BRAND_DARK },
  };
  ws.addRow([]);

  addSection("INCOME");
  addLine("Total Sales Revenue", plData.revenue);
  ws.addRow([]);

  addSection("COST OF GOODS SOLD");
  addLine("Total Purchases", plData.cogs);
  addLine("Gross Profit", plData.grossProfit, true);
  ws.addRow([]);

  addSection("OPERATING EXPENSES");
  plData.expenseBreakdown.forEach((e) => addLine(e.category, e.total));
  addLine("Total Expenses", plData.expenses);
  ws.addRow([]);

  addSection("NET PROFIT");
  addLine("Net Profit / (Loss)", plData.netProfit, true);

  return wb.xlsx.writeBuffer() as unknown as Promise<Buffer>;
};
