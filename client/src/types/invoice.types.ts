import type { Party } from "./party.types";
import type { Item } from "./item.types";
import type { Product } from "./product.types";

export type InvoiceType = "SALE" | "PURCHASE" | "CREDIT_NOTE" | "DEBIT_NOTE";

export type InvoiceStatus =
  | "DRAFT"
  | "SENT"
  | "PAID"
  | "PARTIALLY_PAID"
  | "OVERDUE"
  | "CANCELLED";

export interface InvoiceLineItem {
  id: string;
  invoiceId: string;
  productId?: string;
  itemId: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;      // price per unit (before GST)
  weight?: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  lineTotal: number;
  item?: Item;
  product?: Product;
}

export interface Invoice {
  id: string;
  businessId: string;
  invoiceNumber: string;   // INV-2026-0001
  partyId: string;
  userBusinessId: string;
  type: InvoiceType;
  status: InvoiceStatus;
  invoiceDate: string;
  dueDate?: string;
  subtotal: number;
  totalDiscount: number;
  totalGst: number;
  grandTotal: number;
  notes?: string;
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
  party?: Party;
  lineItems?: InvoiceLineItem[];
}

// ─── Payloads ──────────────────────────────────────────────────

export interface CreateLineItemPayload {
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
}

export interface CreateInvoicePayload {
  partyId: string;
  type?: InvoiceType;
  status?: InvoiceStatus;
  invoiceDate?: string;
  dueDate?: string;
  notes?: string;
  lineItems: CreateLineItemPayload[];
}

export interface UpdateInvoicePayload {
  status?: InvoiceStatus;
  dueDate?: string;
  notes?: string;
}

// ─── GST Breakdown ─────────────────────────────────────────────

export interface GSTBreakdown {
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  lineTotal: number;
}

export interface InvoiceTotals {
  subtotal: number;
  totalCGST: number;
  totalSGST: number;
  totalIGST: number;
  totalGst: number;
  grandTotal: number;
}

// ─── Draft (for InvoiceBuilder local state) ────────────────────

export interface DraftLineItem {
  _id: string;         // local UUID for React key
  itemId: string;
  productId?: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
  weight?: number;
  gstRate: number;
}
