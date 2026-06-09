"use client";

import React, { useRef, useState } from "react";
import { format } from "date-fns";
import { Printer, X, Download, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";
import { toast } from "sonner";

interface InvoicePreviewProps {
  invoice: {
    id?: string;
    invoiceNumber: string;
    invoiceDate: string;
    dueDate?: string;
    type: string;
    status: string;
    subtotal: number;
    totalDiscount: number;
    totalGst: number;
    grandTotal: number;
    notes?: string;
    party: {
      name: string;
      companyName?: string;
      gstNumber?: string;
      phone?: string;
      email?: string;
      address?: string;
      state?: string;
    };
    userBusiness?: {
      business: {
        name: string;
        gstNumber?: string;
        phone?: string;
        email?: string;
        address?: string;
        state?: string;
      };
    };
    lineItems: {
      name: string;
      quantity: number;
      unit: string;
      price: number;
      hsnCode?: string;
      gstRate: number;
      cgst: number;
      sgst: number;
      igst: number;
      lineTotal: number;
      discount?: number;
    }[];
  };
  onClose?: () => void;
  showCloseButton?: boolean;
}

export default function InvoicePreview({
  invoice,
  onClose,
  showCloseButton = true,
}: InvoicePreviewProps) {
  const printRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const business = invoice.userBusiness?.business || {
    name: "UniCord Tech Partner",
    email: "partner@unicord.dev",
    phone: "+91 99999 88888",
    address: "Silicon Valley Tech Hub, Bengaluru, Karnataka",
    state: "Karnataka",
    gstNumber: "29AAAAA0000A1Z1"
  };

  const downloadPdf = async () => {
    if (!invoice.id) {
      toast.error("Invoice ID is missing.");
      return;
    }
    try {
      setIsDownloading(true);
      const res = await api.get(`/invoices/${invoice.id}/pdf`, { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "application/pdf" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `invoice-${invoice.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Official PDF downloaded successfully!");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate PDF download.");
    } finally {
      setIsDownloading(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Invoice - ${invoice.invoiceNumber}</title>
            <style>
              * { box-sizing: border-box; margin: 0; padding: 0; }
              body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #1f2937; font-size: 12px; padding: 40px; background: #fff; }
              .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 32px; border-bottom: 3px solid #7C3AED; padding-bottom: 20px; }
              .brand { font-size: 28px; font-weight: 950; color: #0f172a; letter-spacing: -0.025em; }
              .brand span { color: #7C3AED; }
              .invoice-meta { text-align: right; }
              .invoice-meta h2 { font-size: 20px; font-weight: 800; color: #0f172a; }
              .invoice-meta p { color: #6b7280; margin-top: 4px; }
              .parties { display: flex; gap: 40px; margin-bottom: 28px; }
              .party-box { flex: 1; background: #f9fafb; border-radius: 8px; padding: 16px; border: 1px solid #f3f4f6; }
              .party-box h4 { font-size: 10px; text-transform: uppercase; color: #9ca3af; font-weight: 700; margin-bottom: 8px; letter-spacing: 0.05em; }
              .party-box p { color: #374151; line-height: 1.6; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
              thead tr { background: #0f172a; color: white; }
              thead th { padding: 10px 12px; text-align: left; font-size: 11px; font-weight: 600; }
              tbody tr:nth-child(even) { background: #f9fafb; }
              tbody td { padding: 10px 12px; border-bottom: 1px solid #f3f4f6; }
              .totals { margin-left: auto; width: 280px; }
              .totals-row { display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #f3f4f6; }
              .totals-row.grand { font-weight: 800; font-size: 14px; color: #0f172a; border-top: 2px solid #0f172a; border-bottom: none; padding-top: 10px; }
              .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid #e5e7eb; text-align: center; color: #9ca3af; font-size: 10px; }
              .badge { display: inline-block; padding: 2px 8px; border-radius: 4px; font-weight: 700; font-size: 10px; background: #7C3AED; color: white; }
            </style>
          </head>
          <body>
            <div class="header">
              <div>
                <div class="brand">Neb<span>.ai</span></div>
                <p style="color:#6b7280;margin-top:4px;font-size:11px">by UniCord Tech</p>
                ${business.name ? `<p style="margin-top:8px;font-weight:600;color:#111827">${business.name}</p>` : ""}
                ${business.gstNumber ? `<p style="color:#6b7280">GSTIN: ${business.gstNumber}</p>` : ""}
                ${business.phone ? `<p style="color:#6b7280">${business.phone}</p>` : ""}
              </div>
              <div class="invoice-meta">
                <div class="badge">${invoice.type}</div>
                <h2 style="margin-top:8px">${invoice.invoiceNumber}</h2>
                <p>Date: ${format(new Date(invoice.invoiceDate), "dd MMM yyyy")}</p>
                ${invoice.dueDate ? `<p>Due: ${format(new Date(invoice.dueDate), "dd MMM yyyy")}</p>` : ""}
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
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Rate</th>
                  <th>Disc</th>
                  <th>GST%</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                ${invoice.lineItems.map((li, i) => `
                  <tr>
                    <td>${i + 1}</td>
                    <td>${li.name}</td>
                    <td>${li.quantity}</td>
                    <td>${li.unit}</td>
                    <td>₹${li.price.toFixed(2)}</td>
                    <td>${li.discount ? `-₹${li.discount.toFixed(2)}` : '—'}</td>
                    <td>${li.gstRate}%</td>
                    <td>₹${li.lineTotal.toFixed(2)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>

            <div class="totals">
              <div class="totals-row"><span>Subtotal</span><span>₹${invoice.subtotal.toFixed(2)}</span></div>
              <div class="totals-row"><span>GST</span><span>₹${invoice.totalGst.toFixed(2)}</span></div>
              ${invoice.totalDiscount > 0 ? `<div class="totals-row"><span>Discount</span><span>-₹${invoice.totalDiscount.toFixed(2)}</span></div>` : ""}
              <div class="totals-row grand"><span>Grand Total</span><span>₹${invoice.grandTotal.toFixed(2)}</span></div>
            </div>

            ${invoice.notes ? `<div style="margin-top:24px;background:#f9fafb;padding:12px;border-radius:8px;border: 1px solid #f3f4f6;"><strong>Notes:</strong> ${invoice.notes}</div>` : ""}

            <div class="footer">
              <p>Generated by Neb.ai · UniCord Tech · This is a computer-generated invoice and does not require a signature.</p>
            </div>
            <script>
              window.onload = function() {
                window.print();
                window.onafterprint = function() {
                  window.close();
                };
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className="flex flex-col h-full bg-zinc-50/50 p-2 md:p-6 select-none">
      {/* Top action bar */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-100 mb-6 bg-white p-4 rounded-xl shadow-sm no-print">
        <div className="flex items-center gap-2">
          <Badge className="bg-zinc-900 text-white font-bold text-[10px] uppercase py-0.5 px-2">
            PDF Preview
          </Badge>
          <span className="text-[10px] text-zinc-400 font-mono">WYSIWYG Mode</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={downloadPdf}
            disabled={isDownloading || !invoice.id}
            variant="outline"
            className="rounded-xl border-zinc-200 text-zinc-700 text-xs font-semibold gap-1.5 h-9 px-4 transition-all"
          >
            {isDownloading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            Download PDF
          </Button>

          <Button
            onClick={handlePrint}
            className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-semibold gap-1.5 h-9 px-4 transition-all"
          >
            <Printer className="h-4 w-4" />
            Print Document
          </Button>

          {showCloseButton && onClose && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-9 w-9 rounded-xl border border-zinc-100 text-zinc-400 hover:text-zinc-600 bg-white"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Printable Sheet */}
      <div className="bg-white border border-zinc-200 shadow-lg max-w-4xl mx-auto w-full flex-1 overflow-y-auto p-10 font-sans text-zinc-800 text-xs rounded-xl" ref={printRef}>
        <div className="space-y-8 bg-white">
          
          {/* Header Block */}
          <div className="flex flex-col md:flex-row justify-between gap-6 border-b-3 border-[#7C3AED] pb-6">
            <div className="space-y-2">
              <div className="text-3xl font-black tracking-tight text-[#0B0A16]">
                Neb<span className="text-[#7C3AED]">.ai</span>
              </div>
              <p className="text-[10px] text-zinc-400 leading-none">by UniCord Tech</p>
              {business.name && (
                <p className="text-xs font-bold text-zinc-900 pt-2">
                  {business.name}
                </p>
              )}
              <div className="text-[10px] text-zinc-500 font-mono space-y-0.5 leading-relaxed">
                {business.address && <p>{business.address}</p>}
                {business.phone && <p>PH: {business.phone}</p>}
                {business.email && <p>EMAIL: {business.email}</p>}
                {business.gstNumber && <p className="text-zinc-800 font-bold">GSTIN: {business.gstNumber}</p>}
              </div>
            </div>

            <div className="text-left md:text-right space-y-2">
              <Badge className="bg-[#7C3AED] text-white border-0 shadow-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2.5 rounded">
                {invoice.type}
              </Badge>
              <h2 className="text-xl font-extrabold text-zinc-900 tracking-tight">{invoice.invoiceNumber}</h2>
              <div className="text-[10px] text-zinc-500 font-mono space-y-1">
                <div>Date: {format(new Date(invoice.invoiceDate), "dd MMM yyyy")}</div>
                {invoice.dueDate && (
                  <div>Due: {format(new Date(invoice.dueDate), "dd MMM yyyy")}</div>
                )}
                <div>Status: <span className="font-bold text-zinc-800 uppercase">{invoice.status}</span></div>
              </div>
            </div>
          </div>

          {/* Billed To Block */}
          <div className="flex gap-10">
            <div className="flex-1 bg-zinc-50 border border-zinc-100 rounded-lg p-4">
              <h4 className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider mb-2">Bill To</h4>
              <p className="font-bold text-zinc-900 text-sm">{invoice.party.name}</p>
              {invoice.party.companyName && (
                <p className="text-zinc-600 font-medium">{invoice.party.companyName}</p>
              )}
              <div className="text-[10px] text-zinc-500 font-mono space-y-0.5 mt-2">
                {invoice.party.address && <p>{invoice.party.address}{invoice.party.state ? `, ${invoice.party.state}` : ""}</p>}
                {invoice.party.gstNumber && <p className="text-zinc-800 font-bold">GSTIN: {invoice.party.gstNumber}</p>}
                {invoice.party.email && <p>EMAIL: {invoice.party.email}</p>}
                {invoice.party.phone && <p>PH: {invoice.party.phone}</p>}
              </div>
            </div>
          </div>

          {/* Line Items Table */}
          <div className="border border-zinc-200 rounded-lg overflow-hidden shadow-sm">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="bg-[#0B0A16] text-white font-semibold">
                  <th className="p-3 text-center w-8">#</th>
                  <th className="p-3">Item / Description</th>
                  <th className="p-3 text-center w-16">Qty</th>
                  <th className="p-3 text-center w-16">Unit</th>
                  <th className="p-3 text-right w-24">Rate</th>
                  <th className="p-3 text-right w-20">Disc</th>
                  <th className="p-3 text-center w-16">GST%</th>
                  <th className="p-3 text-right w-28">Total</th>
                </tr>
              </thead>
              <tbody>
                {invoice.lineItems.map((li, index) => (
                  <tr key={index} className="border-b border-zinc-100 even:bg-zinc-50">
                    <td className="p-3 text-center text-zinc-400 font-mono font-medium">{index + 1}</td>
                    <td className="p-3 font-semibold text-zinc-700">{li.name}</td>
                    <td className="p-3 text-center font-mono font-medium text-zinc-600">{li.quantity}</td>
                    <td className="p-3 text-center text-zinc-500 font-medium uppercase">{li.unit}</td>
                    <td className="p-3 text-right font-mono font-medium text-zinc-600">₹{li.price.toFixed(2)}</td>
                    <td className="p-3 text-right font-mono font-medium text-zinc-600">
                      {li.discount ? `-₹{li.discount.toFixed(2)}` : "—"}
                    </td>
                    <td className="p-3 text-center font-mono font-medium text-zinc-600">{li.gstRate}%</td>
                    <td className="p-3 text-right font-mono font-bold text-zinc-900">
                      ₹{li.lineTotal.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals Summary */}
          <div className="flex flex-col md:flex-row justify-between gap-6 pt-4">
            <div className="space-y-4 max-w-sm">
              {invoice.notes && (
                <div className="space-y-1">
                  <span className="text-[9px] uppercase font-bold text-zinc-400 tracking-wider">Remarks / Notes</span>
                  <p className="text-[10px] text-zinc-600 leading-relaxed font-medium bg-zinc-50 border border-zinc-100 p-3 rounded-lg">
                    {invoice.notes}
                  </p>
                </div>
              )}
            </div>

            <div className="w-full md:w-72 space-y-2.5 text-xs">
              <div className="flex items-center justify-between font-medium text-zinc-500">
                <span>Subtotal</span>
                <span className="font-mono font-bold text-zinc-700">₹{invoice.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between font-medium text-zinc-500">
                <span>GST</span>
                <span className="font-mono font-bold text-zinc-700">₹{invoice.totalGst.toFixed(2)}</span>
              </div>
              {invoice.totalDiscount > 0 && (
                <div className="flex items-center justify-between font-medium text-red-500">
                  <span>Discount</span>
                  <span className="font-mono font-bold">-₹{invoice.totalDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="h-px bg-zinc-200 my-1" />
              <div className="flex items-center justify-between py-2 text-sm font-black text-zinc-900 border-t-2 border-zinc-900">
                <span>Grand Total</span>
                <span className="font-mono text-base text-zinc-950">₹{invoice.grandTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          {/* Footer Statement */}
          <div className="footer text-center text-[10px] text-zinc-400 border-t border-zinc-100 pt-6 mt-10">
            <p>Generated by Neb.ai · UniCord Tech · This is a computer-generated invoice and does not require a signature.</p>
          </div>

        </div>
      </div>
    </div>
  );
}
