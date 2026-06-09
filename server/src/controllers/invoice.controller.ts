import { Response } from "express";
import { AuthRequest } from "@/middleware/auth.middleware";
import * as InvoiceService from "@/services/invoice.service";
import * as PdfService from "@/services/pdf.service";
import prisma from "@/config/db";
import { sendSuccess, sendCreated, sendNotFound, sendError, sendBadRequest } from "@/utils/response";

export const getInvoices = async (req: AuthRequest, res: Response) => {
  try {
    const invoices = await InvoiceService.getAll(req.businessId!);
    return sendSuccess(res, invoices);
  } catch (err) {
    return sendError(res, "Failed to fetch invoices", 500, err);
  }
};

export const getInvoiceById = async (req: AuthRequest, res: Response) => {
  try {
    const invoice = await InvoiceService.getById(req.params.id as string, req.businessId!);
    if (!invoice) return sendNotFound(res, "Invoice not found");
    return sendSuccess(res, invoice);
  } catch (err) {
    return sendError(res, "Failed to fetch invoice", 500, err);
  }
};

export const createInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const invoice = await InvoiceService.create(
      req.businessId!,
      req.userBusinessId!,
      req.body
    );
    return sendCreated(res, invoice, "Invoice created");
  } catch (err) {
    return sendError(res, "Failed to create invoice", 500, err);
  }
};

export const updateInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const invoice = await InvoiceService.update(req.params.id as string, req.businessId!, req.body);
    if (!invoice) return sendNotFound(res, "Invoice not found");
    return sendSuccess(res, invoice, "Invoice updated");
  } catch (err) {
    return sendError(res, "Failed to update invoice", 500, err);
  }
};

export const deleteInvoice = async (req: AuthRequest, res: Response) => {
  try {
    await InvoiceService.remove(req.params.id as string, req.businessId!);
    return sendSuccess(res, null, "Invoice deleted");
  } catch (err) {
    return sendError(res, "Failed to delete invoice", 500, err);
  }
};

export const updateStatus = async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const validStatuses = ["DRAFT", "SENT", "PAID", "PARTIALLY_PAID", "OVERDUE", "CANCELLED"];
    if (!status || !validStatuses.includes(status)) {
      return sendError(res, `Invalid status. Must be one of: ${validStatuses.join(", ")}`, 400);
    }
    const id = req.params.id as string;
    const invoice = await prisma.invoice.findFirst({
      where: { id, businessId: req.businessId! },
    });
    if (!invoice) return sendNotFound(res, "Invoice not found");

    const updated = await prisma.invoice.update({
      where: { id },
      data: { status },
      include: { party: true, lineItems: true },
    });
    return sendSuccess(res, updated, `Invoice status updated to ${status}`);
  } catch (err) {
    return sendError(res, "Failed to update invoice status", 500, err);
  }
};

export const generatePdf = async (req: AuthRequest, res: Response) => {
  try {
    const invoice = await InvoiceService.getById(req.params.id as string, req.businessId!);
    if (!invoice) return sendNotFound(res, "Invoice not found");

    const pdfBuffer = await PdfService.generateInvoicePdf(invoice);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="invoice-${invoice.invoiceNumber}.pdf"`);
    return res.send(pdfBuffer);
  } catch (err) {
    return sendError(res, "Failed to generate PDF", 500, err);
  }
};

// Convert quotation / proforma / delivery challan → SALE invoice
export const convertInvoice = async (req: AuthRequest, res: Response) => {
  try {
    const source = await InvoiceService.getById(req.params.id as string, req.businessId!);
    if (!source) return sendNotFound(res, "Source document not found");

    const convertible = ["QUOTATION", "PROFORMA", "DELIVERY_CHALLAN", "SALES_ORDER"];
    if (!convertible.includes(source.type)) {
      return sendError(res, `Cannot convert a document of type ${source.type}`, 400);
    }
    if (source.status === "CONVERTED") {
      return sendError(res, "This document has already been converted", 409);
    }

    // Create the new SALE invoice
    const newInvoice = await InvoiceService.create(
      req.businessId!,
      req.userBusinessId!,
      {
        partyId: source.partyId,
        type: "SALE",
        status: "DRAFT",
        invoiceDate: new Date().toISOString(),
        dueDate: source.dueDate?.toISOString(),
        notes: source.notes ?? undefined,
        lineItems: (source as any).lineItems?.map((li: any) => ({
          itemId: li.itemId,
          productId: li.productId,
          name: li.name,
          quantity: li.quantity,
          unit: li.unit,
          price: li.price,
          weight: li.weight,
          gstRate: li.gstRate,
          cgst: li.cgst,
          sgst: li.sgst,
          igst: li.igst,
          lineTotal: li.lineTotal,
        })) ?? [],
        convertedFromId: source.id,
      }
    );

    // Mark source as CONVERTED
    await prisma.invoice.update({
      where: { id: source.id },
      data: { status: "CONVERTED" },
    });

    return sendCreated(res, newInvoice, `${source.type} converted to Sale Invoice`);
  } catch (err) {
    return sendError(res, "Conversion failed", 500, err);
  }
};
