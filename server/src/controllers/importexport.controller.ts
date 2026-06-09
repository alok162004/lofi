import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import prisma from "@/config/db";
import { sendSuccess, sendError } from "@/utils/response";
import { parse } from "csv-parse/sync";
import ExcelJS from "exceljs";

// ────────────────────────────────────────────────────────────────
// IMPORT
// ────────────────────────────────────────────────────────────────

// ─── Import Items from CSV ────────────────────────────────────────
// Expected CSV headers: name,description,category,salePrice,purchasePrice,gstRate,hsnCode,unit,currentStock,lowStockAlert,itemType
export const importItems = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    if (!req.file) return sendError(res, "No file uploaded", 400);

    const records: any[] = parse(req.file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (!records.length) return sendError(res, "CSV is empty", 400);

    let created = 0;
    let skipped = 0;
    const errors: string[] = [];

    // Get current count for auto itemCode
    let codeCounter = await prisma.item.count({ where: { businessId: bid } });

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNum = i + 2;

      const name = String(row.name || "").trim();
      if (!name) { errors.push(`Row ${rowNum}: name is required`); skipped++; continue; }

      try {
        const existing = await prisma.item.findFirst({ where: { businessId: bid, name } });
        if (existing) { skipped++; errors.push(`Row ${rowNum}: "${name}" already exists — skipped`); continue; }

        codeCounter++;
        const itemCode = `ITM-${String(codeCounter).padStart(4, "0")}`;
        const salePrice = parseFloat(row.salePrice) || 0;

        await prisma.item.create({
          data: {
            businessId:    bid,
            itemCode,
            name,
            description:   row.description || null,
            category:      row.category || null,
            salePrice,
            purchasePrice: parseFloat(row.purchasePrice) || 0,
            wholesalePrice:0,
            gstRate:       parseFloat(row.gstRate) || 0,
            hsnCode:       row.hsnCode || null,
            unit:          row.unit || "pcs",
            currentStock:  parseFloat(row.currentStock) || 0,
            lowStockAlert: parseFloat(row.lowStockAlert) || 10,
            itemType:      ["PRODUCT","SERVICE"].includes((row.itemType || "").toUpperCase())
                             ? (row.itemType.toUpperCase() as "PRODUCT" | "SERVICE")
                             : "PRODUCT",
          },
        });
        created++;
      } catch {
        errors.push(`Row ${rowNum}: Failed to create "${name}"`);
        skipped++;
      }
    }

    return sendSuccess(res, { created, skipped, total: records.length, errors });
  } catch (err) {
    return sendError(res, "Failed to parse CSV", 400, err);
  }
};

// ─── Import Parties from CSV ──────────────────────────────────────
// Expected CSV headers: name,companyName,email,phone,gstNumber,type,address,state,openingBalance
export const importParties = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    if (!req.file) return sendError(res, "No file uploaded", 400);

    const records: any[] = parse(req.file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    if (!records.length) return sendError(res, "CSV is empty", 400);

    let created = 0;
    let skipped = 0;
    const errors: string[] = [];

    let codeCounter = await prisma.party.count({ where: { businessId: bid } });

    for (let i = 0; i < records.length; i++) {
      const row = records[i];
      const rowNum = i + 2;

      const name = String(row.name || "").trim();
      if (!name) { errors.push(`Row ${rowNum}: name is required`); skipped++; continue; }

      try {
        const existing = await prisma.party.findFirst({ where: { businessId: bid, name } });
        if (existing) { skipped++; errors.push(`Row ${rowNum}: "${name}" already exists — skipped`); continue; }

        codeCounter++;
        const partyCode = `PARTY-${String(codeCounter).padStart(4, "0")}`;
        const validTypes = ["CUSTOMER", "SUPPLIER", "BOTH"];
        const type = validTypes.includes((row.type || "").toUpperCase())
          ? (row.type.toUpperCase() as "CUSTOMER" | "SUPPLIER" | "BOTH")
          : "CUSTOMER";

        await prisma.party.create({
          data: {
            businessId:     bid,
            partyCode,
            name,
            companyName:    row.companyName || null,
            email:          row.email || null,
            phone:          row.phone || null,
            gstNumber:      row.gstNumber || null,
            type,
            address:        row.address || null,
            state:          row.state || null,
            openingBalance: parseFloat(row.openingBalance) || 0,
          },
        });
        created++;
      } catch {
        errors.push(`Row ${rowNum}: Failed to create "${name}"`);
        skipped++;
      }
    }

    return sendSuccess(res, { created, skipped, total: records.length, errors });
  } catch (err) {
    return sendError(res, "Failed to parse CSV", 400, err);
  }
};

// ────────────────────────────────────────────────────────────────
// EXPORT
// ────────────────────────────────────────────────────────────────

const BRAND_DARK = "FF0B0A16";
const BRAND_VIOLET = "FF7C3AED";
const WHITE = "FFFFFFFF";

const styleHeader = (row: ExcelJS.Row) => {
  row.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: WHITE }, size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: BRAND_DARK } };
    cell.alignment = { vertical: "middle", horizontal: "center" };
    cell.border = { bottom: { style: "thin", color: { argb: BRAND_VIOLET } } };
  });
  row.height = 22;
};

// ─── Export Items Excel ───────────────────────────────────────────
export const exportItemsCSV = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const items = await prisma.item.findMany({
      where: { businessId: bid },
      orderBy: { name: "asc" },
    });

    const wb = new ExcelJS.Workbook();
    wb.creator = "Neb.ai";
    const ws = wb.addWorksheet("Items");

    ws.columns = [
      { header: "Item Code",      key: "itemCode",      width: 14 },
      { header: "Name",           key: "name",          width: 30 },
      { header: "Type",           key: "itemType",      width: 12 },
      { header: "Category",       key: "category",      width: 18 },
      { header: "Sale Price",     key: "salePrice",     width: 14 },
      { header: "Purchase Price", key: "purchasePrice", width: 16 },
      { header: "GST Rate (%)",   key: "gstRate",       width: 14 },
      { header: "HSN Code",       key: "hsnCode",       width: 14 },
      { header: "Unit",           key: "unit",          width: 10 },
      { header: "Stock",          key: "currentStock",  width: 12 },
      { header: "Low Stock Alert",key: "lowStockAlert", width: 16 },
    ];

    styleHeader(ws.getRow(1));

    items.forEach((item) => {
      ws.addRow({
        itemCode: item.itemCode, name: item.name, itemType: item.itemType,
        category: item.category || "", salePrice: item.salePrice,
        purchasePrice: item.purchasePrice || 0, gstRate: item.gstRate,
        hsnCode: item.hsnCode || "", unit: item.unit,
        currentStock: item.currentStock, lowStockAlert: item.lowStockAlert,
      });
    });

    const buffer = await wb.xlsx.writeBuffer();
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="items-export-${Date.now()}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return sendError(res, "Failed to export items", 500, err);
  }
};

// ─── Export Parties Excel ─────────────────────────────────────────
export const exportPartiesCSV = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const parties = await prisma.party.findMany({
      where: { businessId: bid },
      orderBy: { name: "asc" },
    });

    const wb = new ExcelJS.Workbook();
    wb.creator = "Neb.ai";
    const ws = wb.addWorksheet("Parties");

    ws.columns = [
      { header: "Name",             key: "name",           width: 28 },
      { header: "Company",          key: "companyName",    width: 28 },
      { header: "Type",             key: "type",           width: 12 },
      { header: "GSTIN",            key: "gstNumber",      width: 18 },
      { header: "Email",            key: "email",          width: 28 },
      { header: "Phone",            key: "phone",          width: 16 },
      { header: "Address",          key: "address",        width: 35 },
      { header: "State",            key: "state",          width: 16 },
      { header: "Opening Balance",  key: "openingBalance", width: 18 },
    ];

    styleHeader(ws.getRow(1));

    parties.forEach((p) => {
      ws.addRow({
        name: p.name, companyName: p.companyName || "", type: p.type,
        gstNumber: p.gstNumber || "", email: p.email || "", phone: p.phone || "",
        address: p.address || "", state: p.state || "", openingBalance: p.openingBalance,
      });
    });

    const buffer = await wb.xlsx.writeBuffer();
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    res.setHeader("Content-Disposition", `attachment; filename="parties-export-${Date.now()}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return sendError(res, "Failed to export parties", 500, err);
  }
};

// ─── Full JSON Backup ─────────────────────────────────────────────
export const exportBackup = async (req: AuthRequest, res: Response) => {
  try {
    const bid = req.businessId!;
    const [items, parties, invoices, expenses, bankAccounts] = await Promise.all([
      prisma.item.findMany({ where: { businessId: bid } }),
      prisma.party.findMany({ where: { businessId: bid } }),
      prisma.invoice.findMany({ where: { businessId: bid }, include: { lineItems: true } }),
      prisma.expense.findMany({ where: { businessId: bid } }),
      prisma.bankAccount.findMany({ where: { businessId: bid } }),
    ]);

    const backup = {
      exportedAt: new Date().toISOString(),
      businessId: bid,
      counts: { items: items.length, parties: parties.length, invoices: invoices.length, expenses: expenses.length, bankAccounts: bankAccounts.length },
      data: { items, parties, invoices, expenses, bankAccounts },
    };

    res.setHeader("Content-Type", "application/json");
    res.setHeader("Content-Disposition", `attachment; filename="neb-backup-${Date.now()}.json"`);
    return res.json(backup);
  } catch (err) {
    return sendError(res, "Failed to generate backup", 500, err);
  }
};

// ─── CSV Templates ────────────────────────────────────────────────
export const getItemTemplate = (_req: AuthRequest, res: Response) => {
  const csv =
    "name,description,category,salePrice,purchasePrice,gstRate,hsnCode,unit,currentStock,lowStockAlert,itemType\n" +
    "Sample Product,A great product,Electronics,500,300,18,1234,pcs,100,10,PRODUCT\n" +
    "Sample Service,Consulting work,,1000,0,18,,,0,0,SERVICE\n";
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=\"items-template.csv\"");
  return res.send(csv);
};

export const getPartyTemplate = (_req: AuthRequest, res: Response) => {
  const csv =
    "name,companyName,email,phone,gstNumber,type,address,state,openingBalance\n" +
    "John Doe,Acme Corp,john@acme.com,9876543210,22AAAAA0000A1Z5,CUSTOMER,\"123 MG Road Bengaluru\",Karnataka,5000\n" +
    "Raj Supplies,,raj@supplies.com,9123456789,,SUPPLIER,\"45 Ring Road Pune\",Maharashtra,0\n";
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=\"parties-template.csv\"");
  return res.send(csv);
};
