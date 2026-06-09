"use client";

import React, { useState, useEffect } from "react";
import { useInvoices } from "@/hooks/useInvoices";
import { useParties, Party } from "@/hooks/useParties";
import { useItems, Item } from "@/hooks/useItems";
import { useAuthStore } from "@/store/authStore";
import { useRouter } from "next/navigation";
import InvoicePreview from "./InvoicePreview";
import {
  Plus,
  Trash2,
  FileText,
  Calculator,
  Eye,
  Info,
  Loader2,
  TrendingDown,
  Sparkles,
  CheckCircle,
  HelpCircle,
  FileSpreadsheet
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";

interface LineItemState {
  itemId: string;
  productId?: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
  discount: number;
  weight?: number;
  gstRate: number;
}

export default function InvoiceBuilder() {
  const router = useRouter();
  const { createInvoice, isCreating } = useInvoices();
  const { getParties } = useParties();
  const { data: parties = [], isLoading: isPartiesLoading } = getParties();

  const { data: items = [], isLoading: isItemsLoading } = useItems();

  const { business, userBusiness } = useAuthStore();

  // Invoice main attributes
  const [partyId, setPartyId] = useState("");
  const [invoiceType, setInvoiceType] = useState<"SALE" | "PURCHASE">("SALE");
  const [invoiceDate, setInvoiceDate] = useState(new Date().toISOString().split("T")[0]);
  const [dueDate, setDueDate] = useState("");
  const [totalDiscount, setTotalDiscount] = useState("0");
  const [notes, setNotes] = useState("");
  const [manualInterState, setManualInterState] = useState<boolean | null>(null);

  // Line items state
  const [lineItems, setLineItems] = useState<LineItemState[]>([
    { itemId: "", name: "", quantity: 1, unit: "PCS", price: 0, discount: 0, gstRate: 18 }
  ]);

  // Preview state
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isSplitPreview, setIsSplitPreview] = useState(false);

  // Get selected party details
  const selectedParty = parties.find((p) => p.id === partyId);

  // Derive Inter-State state: origin != destination
  const originState = business?.state || "Karnataka";
  const destinationState = selectedParty?.state || originState;
  const autoIsInterState = originState.toLowerCase().trim() !== destinationState.toLowerCase().trim();
  const isInterState = manualInterState !== null ? manualInterState : autoIsInterState;

  // Sync state if manual is not touched
  useEffect(() => {
    if (manualInterState === null) {
      // Allow state changes to flow naturally
    }
  }, [partyId]);

  // Add new line item row
  const addRow = () => {
    setLineItems([...lineItems, { itemId: "", name: "", quantity: 1, unit: "PCS", price: 0, discount: 0, gstRate: 18 }]);
  };

  // Remove line item row
  const removeRow = (index: number) => {
    if (lineItems.length === 1) {
      toast.warning("Invoices must contain at least one line item.");
      return;
    }
    const newItems = [...lineItems];
    newItems.splice(index, 1);
    setLineItems(newItems);
  };

  // Handle line item change
  const handleItemSelect = (index: number, itemId: string) => {
    const selectedItem = items.find((i) => i.id === itemId);
    if (!selectedItem) return;

    const newItems = [...lineItems];
    newItems[index] = {
      itemId: selectedItem.id,
      name: selectedItem.name,
      quantity: 1,
      unit: selectedItem.unit || "PCS",
      price: selectedItem.salePrice,
      discount: 0,
      gstRate: selectedItem.gstRate,
      weight: selectedItem.weight || undefined,
    };
    setLineItems(newItems);
  };

  // Update line item details
  const updateRowField = (index: number, field: keyof LineItemState, value: any) => {
    const newItems = [...lineItems];
    newItems[index] = {
      ...newItems[index],
      [field]: value,
    };
    setLineItems(newItems);
  };

  // Calculation summaries
  let subtotal = 0;
  let totalGst = 0;
  let cgstTotal = 0;
  let sgstTotal = 0;
  let igstTotal = 0;

  const processedLineItems = lineItems.map((li) => {
    const gross = li.price * li.quantity;
    const discountAmt = li.discount || 0;          // per-line discount amount
    const lineBase = gross - discountAmt;           // taxable after discount
    subtotal += lineBase;

    const lineGst = (lineBase * li.gstRate) / 100;
    totalGst += lineGst;

    const cgst = isInterState ? 0 : lineGst / 2;
    const sgst = isInterState ? 0 : lineGst / 2;
    const igst = isInterState ? lineGst : 0;

    cgstTotal += cgst;
    sgstTotal += sgst;
    igstTotal += igst;

    const lineTotal = lineBase + lineGst;

    return {
      ...li,
      cgst,
      sgst,
      igst,
      lineTotal,
    };
  });

  const discountAmount = parseFloat(totalDiscount) || 0;
  const grandTotal = subtotal + totalGst - discountAmount;

  // Save / Submit handler
  const handleSaveInvoice = async (status: "DRAFT" | "SENT" | "PAID" = "DRAFT") => {
    if (!partyId) {
      toast.error("Please select a billing contact.");
      return;
    }

    const hasEmptyItem = lineItems.some((li) => !li.itemId);
    if (hasEmptyItem) {
      toast.error("Please select valid items for all invoice rows.");
      return;
    }

    const payload = {
      partyId,
      type: invoiceType,
      invoiceDate: new Date(invoiceDate).toISOString(),
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      notes: notes.trim() || undefined,
      totalDiscount: discountAmount,
      isInterState,
      lineItems: processedLineItems.map((li) => ({
        itemId: li.itemId,
        productId: li.productId,
        name: li.name,
        quantity: li.quantity,
        unit: li.unit,
        price: li.price,
        discount: li.discount || 0,
        weight: li.weight,
        gstRate: li.gstRate,
        cgst: li.cgst,
        sgst: li.sgst,
        igst: li.igst,
        lineTotal: li.lineTotal,
      })),
      status,
    };

    try {
      const saved = await createInvoice(payload);
      router.push(`/invoices/${saved.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  // Compile local invoice object for Preview Screen
  const previewInvoiceData = {
    invoiceNumber: "INV-2026-DRAFT",
    invoiceDate,
    dueDate,
    type: invoiceType,
    subtotal,
    totalDiscount: discountAmount,
    totalGst,
    grandTotal,
    notes,
    party: selectedParty || { name: "Pending Selection" },
    userBusiness: {
      business: business || {
        name: "My Business",
        gstNumber: "GSTIN-PENDING",
        phone: "+91 99999 88888",
        email: "billing@neb.ai",
        address: "HQ Address",
        state: "Karnataka",
      },
    },
    lineItems: processedLineItems,
  };

  const renderTaxSummary = () => (
    <div className="bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-800 shadow-sm flex flex-col justify-between h-[450px]">
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
            <Calculator className="h-4 w-4 text-zinc-500" />
            Tax Summary
          </span>
        </div>

        <div className="space-y-3.5 text-xs text-zinc-500">
          <div className="flex items-center justify-between font-medium">
            <span>Taxable Subtotal</span>
            <span className="font-mono font-bold text-zinc-900">₹{subtotal.toFixed(2)}</span>
          </div>
          
          <div className="flex items-center justify-between font-medium">
            <span>CGST (Intra)</span>
            <span className="font-mono font-bold text-zinc-900">₹{cgstTotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between font-medium">
            <span>SGST (Intra)</span>
            <span className="font-mono font-bold text-zinc-900">₹{sgstTotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between font-medium">
            <span>IGST (Inter)</span>
            <span className="font-mono font-bold text-zinc-900">₹{igstTotal.toFixed(2)}</span>
          </div>

          <div className="flex items-center justify-between font-medium border-t border-zinc-100 pt-3">
            <span>Total Tax Liability</span>
            <span className="font-mono font-bold text-zinc-900">₹{totalGst.toFixed(2)}</span>
          </div>

          <div className="flex flex-col gap-1.5 pt-2">
            <Label htmlFor="disc-input" className="text-[10px] font-bold text-zinc-500">Additional Discount (₹)</Label>
            <Input
              id="disc-input"
              type="number"
              min="0"
              placeholder="0"
              value={totalDiscount}
              onChange={(e) => setTotalDiscount(e.target.value)}
              className="h-9 bg-zinc-50 border-zinc-200 text-zinc-800 text-xs font-mono font-bold rounded-lg text-right focus:ring-0 focus:border-zinc-300"
            />
          </div>
        </div>
      </div>

      <div className="border-t border-zinc-100 pt-4 mt-auto">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[9px] uppercase tracking-wider text-zinc-400 block font-semibold">Total Amount</span>
            <span className="text-2xl font-bold font-mono text-zinc-950">
              ₹{grandTotal.toFixed(2)}
            </span>
          </div>
          
          <Button
            onClick={() => handleSaveInvoice("DRAFT")}
            disabled={isCreating || !partyId || lineItems.some(li => !li.itemId)}
            variant="outline"
            className="rounded-xl border-zinc-200 text-zinc-700 font-semibold h-10 px-4 transition-all"
          >
            Save Draft
          </Button>
        </div>
      </div>
    </div>
  );

  const renderGstRules = () => (
    <div className="bg-zinc-50 border border-zinc-100 rounded-2xl p-5 text-xs text-zinc-500 space-y-2">
      <h4 className="font-bold text-[#0B0A16] flex items-center gap-1.5">
        <Info className="h-4 w-4 text-[#7C3AED]" />
        GST Invoicing Rules
      </h4>
      <p className="leading-relaxed">
        Upon final confirmation (Complete & Pay), the inventory levels of all participating child items will adjust down automatically, and the invoice will sync to the partner ledger chronologically.
      </p>
    </div>
  );

  return (
    <div className={`space-y-8 ${isSplitPreview ? "max-w-[90rem]" : "max-w-7xl"} mx-auto pb-12 transition-all duration-300 px-4`}>
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm text-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2">
              New Invoice
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">
            Create Invoice
          </h1>
          <p className="text-zinc-500 text-xs md:text-sm max-w-xl">
            Generate sale invoices and purchase records, split taxes, and automatically update inventory stock.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0 self-start md:self-center">
          <Button
            type="button"
            onClick={() => setIsSplitPreview(!isSplitPreview)}
            variant={isSplitPreview ? "default" : "outline"}
            className={`rounded-xl font-semibold h-10 px-4 gap-2 transition-all ${
              isSplitPreview 
                ? "bg-[#7C3AED] hover:bg-[#6D28D9] text-white border-transparent" 
                : "border-zinc-200 text-zinc-700 bg-white hover:bg-zinc-50"
            }`}
          >
            <Sparkles className="h-4 w-4" />
            {isSplitPreview ? "Close Live View" : "Live Split View"}
          </Button>

          <Button
            type="button"
            onClick={() => setIsPreviewOpen(true)}
            variant="outline"
            className="rounded-xl border-zinc-200 text-zinc-700 bg-white hover:bg-zinc-50 font-semibold h-10 px-4 gap-2 transition-all"
          >
            <Eye className="h-4 w-4" />
            Full Screen
          </Button>

          <Button
            onClick={() => handleSaveInvoice("PAID")}
            disabled={isCreating || !partyId || lineItems.some(li => !li.itemId)}
            className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold h-10 px-5 gap-2 transition-all duration-300"
          >
            <CheckCircle className="h-5 w-5 shrink-0" />
            Complete & Pay
          </Button>
        </div>
      </div>

      <div className={isSplitPreview ? "grid grid-cols-1 xl:grid-cols-12 gap-8" : "grid grid-cols-1 lg:grid-cols-3 gap-8"}>
        {/* Left Side Forms */}
        <div className={isSplitPreview ? "xl:col-span-7 space-y-6" : "lg:col-span-2 space-y-6"}>
          <div className="bg-white border border-zinc-100 shadow-sm rounded-2xl p-6 space-y-6">
            
            {/* Row 1: Contact, Type, Dates */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Contact Picker */}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-[#0B0A16]">Billing Contact (Party)</Label>
                {isPartiesLoading ? (
                  <div className="flex items-center gap-2 text-xs text-zinc-400 py-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Loading contact list...
                  </div>
                ) : (
                  <Select value={partyId} onValueChange={(val) => setPartyId(val || "")}>
                    <SelectTrigger className="border-zinc-200 focus:ring-[#7C3AED] rounded-xl h-10 text-sm bg-white">
                      <SelectValue placeholder="Choose a customer / supplier..." />
                    </SelectTrigger>
                    <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg">
                      {parties.map((p) => (
                        <SelectItem key={p.id} value={p.id} className="text-xs hover:bg-zinc-50 cursor-pointer rounded-lg font-medium">
                          {p.partyCode} - {p.name} {p.companyName ? `(${p.companyName})` : ""}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>

              {/* Invoice Type */}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-[#0B0A16]">Transaction Type</Label>
                <Select
                  value={invoiceType}
                  onValueChange={(val: any) => setInvoiceType(val)}
                >
                  <SelectTrigger className="border-zinc-200 focus:ring-[#7C3AED] rounded-xl h-10 text-sm bg-white">
                    <SelectValue placeholder="Transaction classification..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg">
                    <SelectItem value="SALE" className="text-xs cursor-pointer">Sale (Receivable Output)</SelectItem>
                    <SelectItem value="PURCHASE" className="text-xs cursor-pointer">Purchase (Payable Input)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Dates */}
              <div className="space-y-2">
                <Label htmlFor="date-invoice" className="text-xs font-bold text-[#0B0A16]">Invoice Date</Label>
                <Input
                  id="date-invoice"
                  type="date"
                  value={invoiceDate}
                  onChange={(e) => setInvoiceDate(e.target.value)}
                  className="border-zinc-200 focus:border-[#7C3AED] rounded-xl h-10 text-sm bg-white"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="date-due" className="text-xs font-bold text-[#0B0A16]">Due Date (Optional)</Label>
                <Input
                  id="date-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="border-zinc-200 focus:border-[#7C3AED] rounded-xl h-10 text-sm bg-white"
                />
              </div>

            </div>

            {/* Indian GST Rules derived parameters */}
            {selectedParty && (
              <div className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5 font-semibold text-zinc-700">
                    <Info className="h-4 w-4 text-[#7C3AED]" />
                    GST Supply Rules Analysis
                  </div>
                  <Badge className="bg-violet-50 text-violet-600 hover:bg-violet-50 border-none font-bold text-[9px]">
                    Auto-Mapped
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-[10px] text-zinc-500 font-medium font-mono pt-1">
                  <div>Origin State: <span className="font-bold text-[#0B0A16]">{originState}</span></div>
                  <div>Destination State: <span className="font-bold text-[#0B0A16]">{destinationState}</span></div>
                  <div>Supply Context: <span className="font-bold text-[#7C3AED]">{isInterState ? "INTER-STATE (IGST)" : "INTRA-STATE (CGST+SGST)"}</span></div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-zinc-200/50">
                  <span className="text-[10px] text-zinc-400 font-semibold">Override Supply Routing Manually</span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-400">Intra-State</span>
                    <Switch
                      checked={isInterState}
                      onCheckedChange={(checked) => setManualInterState(checked)}
                      className="data-[state=checked]:bg-[#7C3AED]"
                    />
                    <span className="text-[10px] text-zinc-400">Inter-State</span>
                  </div>
                </div>
              </div>
            )}

            {/* Line items dynamic grid */}
            <div className="space-y-4 pt-4 border-t border-zinc-100">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#0B0A16] flex items-center gap-1.5">
                  <FileSpreadsheet className="h-4 w-4 text-[#7C3AED]" />
                  Billing Line Items
                </h3>
                <span className="text-[10px] text-zinc-400 font-mono">Indian HSN Compliant</span>
              </div>

              {/* Table wrapper */}
              <div className="border border-zinc-100 rounded-xl overflow-hidden shadow-sm bg-zinc-50/50">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                      <th className="p-3">Item Search</th>
                      <th className="p-3 w-16 text-center">Qty</th>
                      <th className="p-3 w-28 text-right">Price (₹)</th>
                      <th className="p-3 w-24 text-right">Disc (₹)</th>
                      <th className="p-3 w-20 text-center">GST %</th>
                      <th className="p-3 w-24 text-right">Tax Split</th>
                      <th className="p-3 w-24 text-right">Total (₹)</th>
                      <th className="p-3 w-10 text-center"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {lineItems.map((li, index) => {
                      const selectedItem = items.find((i) => i.id === li.itemId);
                      const baseLine = li.price * li.quantity;
                      const discAmt = li.discount || 0;
                      const taxableBase = baseLine - discAmt;
                      const gstAmt = (taxableBase * li.gstRate) / 100;
                      const splitDisplay = isInterState 
                        ? `I: ₹${gstAmt.toFixed(0)}` 
                        : `C: ₹${(gstAmt/2).toFixed(0)} / S: ₹${(gstAmt/2).toFixed(0)}`;

                      return (
                        <tr key={index} className="border-b border-zinc-100 bg-white hover:bg-zinc-50/20">
                          {/* Item Dropdown */}
                          <td className="p-3">
                            {isItemsLoading ? (
                              <div className="text-[10px] text-zinc-400">Loading catalog...</div>
                            ) : (
                              <Select
                                value={li.itemId}
                                onValueChange={(val) => handleItemSelect(index, val || "")}
                              >
                                <SelectTrigger className="border-zinc-200 focus:ring-[#7C3AED] rounded-lg h-9 text-xs bg-white">
                                  <SelectValue placeholder="Select item..." />
                                </SelectTrigger>
                                <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg max-h-52">
                                  {items.map((item) => (
                                    <SelectItem key={item.id} value={item.id} className="text-xs hover:bg-zinc-50 cursor-pointer rounded-lg font-medium">
                                      {item.itemCode} - {item.name} (₹{item.salePrice.toFixed(0)})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                            {selectedItem?.hsnCode && (
                              <span className="text-[9px] font-mono text-zinc-400 block mt-1">HSN: {selectedItem.hsnCode}</span>
                            )}
                          </td>

                          {/* Quantity */}
                          <td className="p-3">
                            <Input
                              type="number"
                              min="1"
                              value={li.quantity}
                              onChange={(e) => updateRowField(index, "quantity", parseInt(e.target.value) || 0)}
                              className="border-zinc-200 focus:border-[#7C3AED] rounded-lg h-9 text-center text-xs px-1 bg-white"
                            />
                            {selectedItem?.unit && (
                              <span className="text-[9px] text-zinc-400 block text-center mt-1 uppercase font-bold">{selectedItem.unit}</span>
                            )}
                          </td>

                          {/* Price */}
                          <td className="p-3">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={li.price}
                              onChange={(e) => updateRowField(index, "price", parseFloat(e.target.value) || 0)}
                              className="border-zinc-200 focus:border-[#7C3AED] rounded-lg h-9 text-right text-xs bg-white"
                            />
                          </td>

                          {/* Per-line Discount */}
                          <td className="p-3">
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={li.discount || ""}
                              placeholder="0"
                              onChange={(e) => updateRowField(index, "discount", parseFloat(e.target.value) || 0)}
                              className="border-zinc-200 focus:border-[#7C3AED] rounded-lg h-9 text-right text-xs bg-white"
                            />
                          </td>

                          {/* GST Rate */}
                          <td className="p-3">
                            <Select
                              value={li.gstRate.toString()}
                              onValueChange={(val) => updateRowField(index, "gstRate", parseInt(val || "0"))}
                            >
                              <SelectTrigger className="border-zinc-200 focus:ring-[#7C3AED] rounded-lg h-9 text-xs bg-white">
                                <SelectValue placeholder="GST" />
                              </SelectTrigger>
                              <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg">
                                {[0, 5, 12, 18, 28].map((rate) => (
                                  <SelectItem key={rate} value={rate.toString()} className="text-xs cursor-pointer">
                                    {rate}%
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </td>

                          {/* Tax splits */}
                          <td className="p-3 text-right font-mono text-[9px] font-bold text-zinc-400">
                            {li.itemId ? splitDisplay : "-"}
                          </td>

                          {/* Line Total */}
                          <td className="p-3 text-right font-mono font-bold text-[#0B0A16]">
                            ₹{(taxableBase + gstAmt).toFixed(2)}
                          </td>

                          {/* Action */}
                          <td className="p-3 text-center">
                            <Button
                              size="icon"
                              variant="ghost"
                              type="button"
                              onClick={() => removeRow(index)}
                              className="h-8 w-8 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Add Row Button */}
              <Button
                type="button"
                onClick={addRow}
                className="rounded-xl border border-dashed border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-500 font-semibold h-10 w-full justify-center gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Billing Row
              </Button>
            </div>

            {/* Notes Section */}
            <div className="space-y-2 pt-4 border-t border-zinc-100">
              <Label htmlFor="remarks" className="text-xs font-bold text-[#0B0A16]">Remarks / Terms & Conditions</Label>
              <Textarea
                id="remarks"
                placeholder="Include custom terms or bank transfer details here..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[80px] border-zinc-200 focus:border-[#7C3AED] rounded-xl text-sm bg-white"
              />
            </div>

          </div>

          {/* Render Tax Summary here if in split mode to stack it on the left */}
          {isSplitPreview && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
              {renderTaxSummary()}
              {renderGstRules()}
            </div>
          )}
        </div>

        {/* Right Column: Tax Summary (regular view) OR Live Preview (split view) */}
        {isSplitPreview ? (
          <div className="xl:col-span-5 xl:sticky xl:top-[5.5rem] h-[calc(100vh-8.5rem)] rounded-2xl border border-zinc-200 shadow-sm bg-white overflow-hidden">
            <InvoicePreview
              invoice={previewInvoiceData as any}
              showCloseButton={false}
            />
          </div>
        ) : (
          <div className="lg:col-span-1 space-y-6">
            {renderTaxSummary()}
            {renderGstRules()}
          </div>
        )}
      </div>

      {/* Full Sheet Overlay Preview Modal */}
      {isPreviewOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-5xl h-[90vh] shadow-2xl overflow-hidden border border-zinc-100">
            <InvoicePreview
              invoice={previewInvoiceData as any}
              onClose={() => setIsPreviewOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
