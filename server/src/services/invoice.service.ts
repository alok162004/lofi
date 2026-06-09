import prisma from "@/config/db";
import { generateInvoiceNumber } from "@/utils/idGenerator";
import { adjustStock } from "@/services/item.service";

export const getAll = async (businessId: string, filters?: { status?: string; type?: string }) => {
  return prisma.invoice.findMany({
    where: {
      businessId,
      ...(filters?.status ? { status: filters.status as any } : {}),
      ...(filters?.type ? { type: filters.type as any } : {}),
    },
    include: {
      party: true,
      userBusiness: true,
      lineItems: true,
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getById = async (id: string, businessId: string) => {
  return prisma.invoice.findFirst({
    where: { id, businessId },
    include: {
      party: true,
      userBusiness: true,
      lineItems: {
        include: {
          item: true,
          product: true,
        },
      },
    },
  });
};

export interface CreateInvoicePayload {
  partyId: string;
  type?: string;
  status?: string;
  invoiceDate?: string;
  dueDate?: string;
  notes?: string;
  convertedFromId?: string;
  lineItems: Array<{
    itemId: string;
    productId?: string;
    name: string;
    quantity: number;
    unit: string;
    price: number;
    weight?: number;
    gstRate: number;
    cgst: number;
    sgst: number;
    igst: number;
    lineTotal: number;
  }>;
}

export const create = async (
  businessId: string,
  userBusinessId: string,
  payload: CreateInvoicePayload
) => {
  const { lineItems, partyId, type = "SALE", status = "DRAFT", invoiceDate, dueDate, notes, convertedFromId } = payload;

  // Calculate totals
  const subtotal = lineItems.reduce((s, li) => s + li.price * li.quantity, 0);
  const totalGst = lineItems.reduce((s, li) => s + li.cgst + li.sgst + li.igst, 0);
  const grandTotal = subtotal + totalGst;

  // Generate invoice number
  const year = new Date().getFullYear();
  const countThisYear = await prisma.invoice.count({
    where: { businessId, invoiceDate: { gte: new Date(`${year}-01-01`) } },
  });
  const invoiceNumber = generateInvoiceNumber(year, countThisYear + 1);

  return prisma.$transaction(async (tx) => {
    // 1. Create the invoice and all line items atomically
    const invoice = await tx.invoice.create({
      data: {
        businessId,
        userBusinessId,
        partyId,
        invoiceNumber,
        type: type as any,
        status: status as any,
        invoiceDate: invoiceDate ? new Date(invoiceDate) : new Date(),
        dueDate: dueDate ? new Date(dueDate) : undefined,
        subtotal,
        totalDiscount: 0,
        totalGst,
        grandTotal,
        notes,
        convertedFromId,
        lineItems: {
          create: lineItems.map((li) => ({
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
          })),
        },
      },
      include: {
        party: true,
        lineItems: true,
      },
    });

    // 2. Auto-adjust stock for each line item based on invoice type
    // SALE / DEBIT_NOTE  → stock goes DOWN (goods leaving)
    // PURCHASE / CREDIT_NOTE → stock goes UP (goods coming in)
    for (const li of lineItems) {
      let delta = 0;
      if (type === "SALE" || type === "DEBIT_NOTE") {
        delta = -li.quantity;
      } else if (type === "PURCHASE" || type === "CREDIT_NOTE") {
        delta = li.quantity;
      }
      if (delta !== 0) {
        await adjustStock(li.itemId, businessId, delta, `Invoice ${invoiceNumber}`);
      }
    }

    return invoice;
  });
};

export const update = async (id: string, businessId: string, data: any) => {
  return prisma.invoice.updateMany({ where: { id, businessId }, data });
};

export const remove = async (id: string, businessId: string) => {
  return prisma.invoice.deleteMany({ where: { id, businessId } });
};

export const convert = async (id: string, businessId: string, userBusinessId: string) => {
  const source = await prisma.invoice.findFirst({
    where: { id, businessId },
    include: { lineItems: true },
  });

  if (!source) {
    throw new Error("Source document not found");
  }

  const allowedTypes = ["QUOTATION", "PROFORMA", "DELIVERY_CHALLAN", "SALES_ORDER"];
  if (!allowedTypes.includes(source.type)) {
    throw new Error(`Cannot convert document of type ${source.type}`);
  }

  if (source.status === "CONVERTED") {
    throw new Error("Document has already been converted");
  }

  const payload: CreateInvoicePayload = {
    partyId: source.partyId,
    type: "SALE",
    status: "DRAFT",
    invoiceDate: new Date().toISOString(),
    notes: source.notes
      ? `Converted from ${source.type} #${source.invoiceNumber}. ${source.notes}`
      : `Converted from ${source.type} #${source.invoiceNumber}`,
    lineItems: source.lineItems.map((li) => ({
      itemId: li.itemId,
      productId: li.productId || undefined,
      name: li.name,
      quantity: li.quantity,
      unit: li.unit,
      price: li.price,
      weight: li.weight || undefined,
      gstRate: li.gstRate,
      cgst: li.cgst,
      sgst: li.sgst,
      igst: li.igst,
      lineTotal: li.lineTotal,
    })),
  };

  const newInvoice = await create(businessId, userBusinessId, payload);

  await prisma.$transaction([
    prisma.invoice.update({
      where: { id },
      data: { status: "CONVERTED" },
    }),
    prisma.invoice.update({
      where: { id: newInvoice.id },
      data: { convertedFromId: source.id },
    }),
  ]);

  return newInvoice;
};
