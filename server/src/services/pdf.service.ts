import puppeteer from "puppeteer";

interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: Date | string;
  dueDate?: Date | string | null;
  type: string;
  status: string;
  notes?: string | null;
  party: {
    name: string;
    companyName?: string | null;
    email?: string | null;
    phone?: string | null;
    address?: string | null;
    state?: string | null;
    gstNumber?: string | null;
  };
  userBusiness?: {
    name: string;
    business?: {
      name: string;
      gstNumber?: string | null;
      phone?: string | null;
      address?: string | null;
    } | null;
  } | null;
  lineItems: Array<{
    name: string;
    quantity: number;
    unit: string;
    price: number;
    hsnCode?: string | null;
    gstRate: number;
    cgst: number;
    sgst: number;
    igst: number;
    lineTotal: number;
    discount?: number;
  }>;
  subtotal: number;
  totalDiscount: number;
  totalGst: number;
  grandTotal: number;
}

const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);

const formatDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

export const generateInvoicePdf = async (invoice: InvoiceData): Promise<Buffer> => {
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Segoe UI', sans-serif; color: #1a1a2e; font-size: 12px; padding: 40px; background: #fff; }
    .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; border-bottom: 3px solid #7C3AED; padding-bottom: 20px; }
    .brand { font-size: 28px; font-weight: 900; color: #0B0A16; letter-spacing: 2px; }
    .brand span { color: #7C3AED; }
    .invoice-meta { text-align: right; }
    .invoice-meta h2 { font-size: 20px; font-weight: 700; color: #0B0A16; }
    .invoice-meta p { color: #666; margin-top: 4px; }
    .parties { display: flex; gap: 40px; margin-bottom: 28px; }
    .party-box { flex: 1; background: #f8f9fa; border-radius: 8px; padding: 16px; }
    .party-box h4 { font-size: 10px; text-transform: uppercase; color: #999; font-weight: 600; margin-bottom: 8px; }
    .party-box p { color: #333; line-height: 1.6; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
    thead tr { background: #0B0A16; color: white; }
    thead th { padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; }
    tbody tr:nth-child(even) { background: #f8f9fa; }
    tbody td { padding: 10px 12px; border-bottom: 1px solid #eee; }
    .totals { margin-left: auto; width: 280px; }
    .totals-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #eee; }
    .totals-row.grand { font-weight: 800; font-size: 14px; color: #0B0A16; border-top: 2px solid #0B0A16; border-bottom: none; padding-top: 10px; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #eee; text-align: center; color: #999; font-size: 10px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-weight: 700; font-size: 10px; background: #7C3AED; color: white; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">Neb<span>.ai</span></div>
      <p style="color:#666;margin-top:4px;font-size:11px">by UniCord Tech</p>
      ${invoice.userBusiness?.business?.name ? `<p style="margin-top:8px;font-weight:600">${invoice.userBusiness.business.name}</p>` : ""}
      ${invoice.userBusiness?.business?.gstNumber ? `<p style="color:#666">GSTIN: ${invoice.userBusiness.business.gstNumber}</p>` : ""}
      ${invoice.userBusiness?.business?.phone ? `<p style="color:#666">${invoice.userBusiness.business.phone}</p>` : ""}
    </div>
    <div class="invoice-meta">
      <div class="badge">${invoice.type}</div>
      <h2 style="margin-top:8px">${invoice.invoiceNumber}</h2>
      <p>Date: ${formatDate(invoice.invoiceDate)}</p>
      ${invoice.dueDate ? `<p>Due: ${formatDate(invoice.dueDate)}</p>` : ""}
      <p style="margin-top:6px">Status: <strong>${invoice.status}</strong></p>
    </div>
  </div>

  <div class="parties">
    <div class="party-box">
      <h4>Bill To</h4>
      <p><strong>${invoice.party.name}</strong></p>
      ${invoice.party.companyName ? `<p>${invoice.party.companyName}</p>` : ""}
      ${invoice.party.gstNumber ? `<p>GSTIN: ${invoice.party.gstNumber}</p>` : ""}
      ${invoice.party.address ? `<p>${invoice.party.address}${invoice.party.state ? `, ${invoice.party.state}` : ""}</p>` : ""}
      ${invoice.party.email ? `<p>${invoice.party.email}</p>` : ""}
      ${invoice.party.phone ? `<p>${invoice.party.phone}</p>` : ""}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th>#</th>
        <th>Item / Description</th>
        <th>HSN/SAC</th>
        <th>Qty</th>
        <th>Unit</th>
        <th>Rate</th>
        <th>Disc</th>
        <th>GST%</th>
        <th>GST Amt</th>
        <th>Total</th>
      </tr>
    </thead>
    <tbody>
      ${invoice.lineItems.map((li, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${li.name}</td>
          <td style="color:#666;font-size:10px">${li.hsnCode || '—'}</td>
          <td>${li.quantity}</td>
          <td>${li.unit}</td>
          <td>${formatCurrency(li.price)}</td>
          <td>${li.discount ? `-${formatCurrency(li.discount)}` : '—'}</td>
          <td>${li.gstRate}%</td>
          <td>${formatCurrency(li.cgst + li.sgst + li.igst)}</td>
          <td>${formatCurrency(li.lineTotal)}</td>
        </tr>
      `).join("")}
    </tbody>
  </table>

  <div class="totals">
    <div class="totals-row"><span>Subtotal</span><span>${formatCurrency(invoice.subtotal)}</span></div>
    <div class="totals-row"><span>GST</span><span>${formatCurrency(invoice.totalGst)}</span></div>
    ${invoice.totalDiscount > 0 ? `<div class="totals-row"><span>Discount</span><span>-${formatCurrency(invoice.totalDiscount)}</span></div>` : ""}
    <div class="totals-row grand"><span>Grand Total</span><span>${formatCurrency(invoice.grandTotal)}</span></div>
  </div>

  ${invoice.notes ? `<div style="margin-top:24px;background:#f8f9fa;padding:12px;border-radius:8px;"><strong>Notes:</strong> ${invoice.notes}</div>` : ""}

  <div class="footer">
    <p>Generated by Neb.ai · UniCord Tech · This is a computer-generated invoice and does not require a signature.</p>
  </div>
</body>
</html>`;

  const browser = await puppeteer.launch({
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdfBuffer = await page.pdf({ format: "A4", printBackground: true });
    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
};
