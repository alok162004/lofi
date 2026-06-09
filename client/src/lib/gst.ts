/**
 * GST calculation utilities
 * Indian GST: split into CGST + SGST (intra-state) or IGST (inter-state)
 */

export interface GSTBreakdown {
  cgst: number;
  sgst: number;
  igst: number;
  totalGst: number;
  priceBeforeGst: number;
  priceAfterGst: number;
}

/**
 * Calculate GST breakdown from a base price and GST rate
 * @param basePrice - Price before GST
 * @param gstRate   - GST rate as percentage (e.g., 18 for 18%)
 * @param isInterState - true → IGST only; false → CGST + SGST split
 */
export function calculateGST(
  basePrice: number,
  gstRate: number,
  isInterState = false
): GSTBreakdown {
  const totalGst = (basePrice * gstRate) / 100;
  const cgst = isInterState ? 0 : totalGst / 2;
  const sgst = isInterState ? 0 : totalGst / 2;
  const igst = isInterState ? totalGst : 0;

  return {
    cgst,
    sgst,
    igst,
    totalGst,
    priceBeforeGst: basePrice,
    priceAfterGst: basePrice + totalGst,
  };
}

/**
 * Format a GST number for display
 */
export function formatGSTNumber(gst: string): string {
  return gst.toUpperCase().trim();
}
