/**
 * Server-side GST calculation service
 *
 * Mirrors the client-side lib/gst.ts logic exactly so totals
 * computed during invoice creation match what the UI shows.
 *
 * INTRA-STATE (same state) → CGST + SGST (each = gstRate / 2)
 * INTER-STATE  (diff state) → IGST only  (= gstRate)
 */

export type SupplyType = "INTRA" | "INTER";

// ─── State code lookup ────────────────────────────────────────
// Matches standard Indian state codes (first 2 digits of GSTIN)
const STATE_CODES: Record<string, string> = {
  "01": "Jammu & Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "27": "Maharashtra",
  "29": "Karnataka",
  "30": "Goa",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "36": "Telangana",
  "37": "Andhra Pradesh",
};

/**
 * Detect whether a supply is intra-state or inter-state.
 *
 * @param businessState  - State name or 2-digit code of the seller's business
 * @param partyState     - State name or 2-digit code of the buyer/party
 */
export function detectSupplyType(
  businessState?: string | null,
  partyState?: string | null
): SupplyType {
  if (!businessState || !partyState) return "INTRA"; // default safe
  const normalise = (s: string) => s.trim().toLowerCase();
  return normalise(businessState) === normalise(partyState) ? "INTRA" : "INTER";
}

// ─── Line-item GST breakdown ─────────────────────────────────

export interface LineItemGST {
  taxableAmount: number; // price × qty
  cgst: number;
  sgst: number;
  igst: number;
  lineTotal: number;     // taxableAmount + all GST
}

/**
 * Calculate GST for a single invoice line item.
 *
 * @param price       - Unit price (before GST)
 * @param qty         - Quantity
 * @param gstRate     - GST rate percentage (e.g. 18 for 18%)
 * @param supplyType  - "INTRA" → CGST+SGST ; "INTER" → IGST only
 */
export function calculateLineItemGST(
  price: number,
  qty: number,
  gstRate: number,
  supplyType: SupplyType
): LineItemGST {
  const taxableAmount = price * qty;
  const totalGst = (taxableAmount * gstRate) / 100;

  if (supplyType === "INTER") {
    return {
      taxableAmount,
      cgst: 0,
      sgst: 0,
      igst: totalGst,
      lineTotal: taxableAmount + totalGst,
    };
  }

  // INTRA — split equally into CGST and SGST
  const half = totalGst / 2;
  return {
    taxableAmount,
    cgst: half,
    sgst: half,
    igst: 0,
    lineTotal: taxableAmount + totalGst,
  };
}

// ─── Invoice totals ───────────────────────────────────────────

export interface InvoiceTotals {
  subtotal: number;     // sum of taxableAmounts
  totalCGST: number;
  totalSGST: number;
  totalIGST: number;
  totalGst: number;     // CGST + SGST + IGST
  grandTotal: number;   // subtotal + totalGst
}

/**
 * Aggregate line-item GST breakdowns into invoice-level totals.
 */
export function calculateInvoiceTotals(
  lineItems: LineItemGST[]
): InvoiceTotals {
  const subtotal   = lineItems.reduce((s, li) => s + li.taxableAmount, 0);
  const totalCGST  = lineItems.reduce((s, li) => s + li.cgst, 0);
  const totalSGST  = lineItems.reduce((s, li) => s + li.sgst, 0);
  const totalIGST  = lineItems.reduce((s, li) => s + li.igst, 0);
  const totalGst   = totalCGST + totalSGST + totalIGST;

  return {
    subtotal,
    totalCGST,
    totalSGST,
    totalIGST,
    totalGst,
    grandTotal: subtotal + totalGst,
  };
}
