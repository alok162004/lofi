"use client";

import React, { useState } from "react";
import { useInvoices, Invoice } from "@/hooks/useInvoices";
import { 
  Plus, 
  Search, 
  FileText, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  FileCheck, 
  Eye, 
  Loader2,
  Trash2,
  DollarSign,
  AlertCircle
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import StatCard from "@/components/dashboard/StatCard";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function InvoicesPage() {
  const { getInvoices, updateStatus } = useInvoices();

  // Search & Filters state
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState<"ALL" | "SALE" | "PURCHASE">("ALL");
  const [selectedStatus, setSelectedStatus] = useState<"ALL" | "DRAFT" | "PAID" | "OVERDUE">("ALL");

  const queryType = selectedType === "ALL" ? undefined : selectedType;
  const queryStatus = selectedStatus === "ALL" ? undefined : selectedStatus;

  const { data: invoices = [], isLoading } = getInvoices({
    type: queryType,
    status: queryStatus
  });

  const filteredInvoices = invoices.filter((inv) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(term) ||
      (inv.party && inv.party.name.toLowerCase().includes(term)) ||
      (inv.party && inv.party.companyName && inv.party.companyName.toLowerCase().includes(term));

    return matchesSearch;
  });

  // Calculate quick analytics cards
  const salesVal = invoices.filter(i => i.type === "SALE").reduce((acc, curr) => acc + curr.grandTotal, 0);
  const purchaseVal = invoices.filter(i => i.type === "PURCHASE").reduce((acc, curr) => acc + curr.grandTotal, 0);
  const gstTotal = invoices.reduce((acc, curr) => acc + curr.totalGst, 0);
  const unpaidVal = invoices.filter(i => i.status !== "PAID" && i.status !== "CANCELLED").reduce((acc, curr) => acc + curr.grandTotal, 0);

  const statusColors: Record<string, string> = {
    PAID: "bg-emerald-50 text-emerald-600 border-emerald-100",
    DRAFT: "bg-zinc-100 text-zinc-500 border-zinc-200",
    OVERDUE: "bg-red-50 text-red-600 border-red-100",
    SENT: "bg-[#7C3AED]/10 text-[#7C3AED] border-[#7C3AED]/20",
    PARTIALLY_PAID: "bg-amber-50 text-amber-600 border-amber-100",
    CANCELLED: "bg-zinc-100 text-zinc-400 border-zinc-100 line-through"
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm text-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2">
              Billing Ledger
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">
            Invoices
          </h1>
          <p className="text-zinc-500 text-xs md:text-sm max-w-xl">
            Track sales outputs and purchase ledger inputs. All calculations are managed under Indian GST guidelines.
          </p>
        </div>

        <Link href="/invoices/new" className="shrink-0 self-start md:self-center">
          <Button
            className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold h-10 px-5 gap-2 transition-all duration-200"
          >
            <Plus className="h-4 w-4 shrink-0" />
            Create Invoice
          </Button>
        </Link>
      </div>

      {/* Analytics Highlights grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Receivables (Sales)"
          value={`₹${salesVal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
          icon={TrendingUp}
          trend={{ type: "positive", value: "+12% vs last month" }}
        />
        <StatCard
          title="Total Payables (Purchases)"
          value={`₹${purchaseVal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
          icon={TrendingDown}
          trend={{ type: "negative", value: "-4% vs last month" }}
        />
        <StatCard
          title="GST Tax Collected"
          value={`₹${gstTotal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
          icon={FileCheck}
          subtext="Current liabilities pool"
        />
        <StatCard
          title="Outstanding Balance"
          value={`₹${unpaidVal.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`}
          icon={AlertCircle}
          subtext="Draft or sent invoices"
        />
      </div>

      {/* Filters and search section */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-zinc-100 shadow-sm justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            placeholder="Search invoice number, party..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] focus:ring-1 focus:ring-[#7C3AED] rounded-xl text-sm"
          />
        </div>

        {/* Filter Selection pill row */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <Select
            value={selectedType}
            onValueChange={(val: any) => setSelectedType(val)}
          >
            <SelectTrigger className="w-36 border-zinc-200 rounded-xl h-9 text-xs">
              <SelectValue placeholder="Invoice Type" />
            </SelectTrigger>
            <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg">
              <SelectItem value="ALL" className="text-xs">All Types</SelectItem>
              <SelectItem value="SALE" className="text-xs">Sale (Output)</SelectItem>
              <SelectItem value="PURCHASE" className="text-xs">Purchase (Input)</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={selectedStatus}
            onValueChange={(val: any) => setSelectedStatus(val)}
          >
            <SelectTrigger className="w-36 border-zinc-200 rounded-xl h-9 text-xs">
              <SelectValue placeholder="Billing Status" />
            </SelectTrigger>
            <SelectContent className="bg-white border-zinc-100 rounded-xl shadow-lg">
              <SelectItem value="ALL" className="text-xs">All Statuses</SelectItem>
              <SelectItem value="DRAFT" className="text-xs">Draft</SelectItem>
              <SelectItem value="PAID" className="text-xs">Paid</SelectItem>
              <SelectItem value="OVERDUE" className="text-xs">Overdue</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main Ledger Table */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-[#7C3AED]" />
          <span className="text-zinc-500 text-xs font-medium">Fetching invoicing records...</span>
        </div>
      ) : filteredInvoices.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-white border border-zinc-100 rounded-3xl text-center shadow-sm">
          <div className="h-14 w-14 rounded-2xl bg-zinc-50 flex items-center justify-center border border-zinc-100 mb-4 text-zinc-400">
            <FileText className="h-7 w-7" />
          </div>
          <h3 className="text-base font-bold text-[#0B0A16]">No invoices found</h3>
          <p className="text-zinc-400 text-xs max-w-sm mt-1">
            {searchTerm || selectedType !== "ALL" || selectedStatus !== "ALL"
              ? "We couldn't find any invoice sheets matching your search criteria."
              : "Compose your first invoice output to link contacts and adjust inventory stock."}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-zinc-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                  <th className="p-4">Invoice Ref</th>
                  <th className="p-4">Billing Date</th>
                  <th className="p-4">Contact (Party)</th>
                  <th className="p-4">Type</th>
                  <th className="p-4 text-right">Tax GST (₹)</th>
                  <th className="p-4 text-right">Total Amount (₹)</th>
                  <th className="p-4 text-center">Status</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredInvoices.map((inv) => {
                  const balanceColor = inv.type === "SALE" ? "text-emerald-600" : "text-zinc-700";

                  return (
                    <tr key={inv.id} className="border-b border-zinc-50 hover:bg-zinc-50/50">
                      <td className="p-4">
                        <Link href={`/invoices/${inv.id}`} className="font-bold text-zinc-700 hover:text-[#7C3AED] flex items-center gap-1.5 font-mono">
                          <FileText className="h-4 w-4 text-zinc-400" />
                          {inv.invoiceNumber}
                        </Link>
                      </td>
                      <td className="p-4 font-mono font-medium text-zinc-500">
                        {format(new Date(inv.invoiceDate), "dd MMM yyyy")}
                      </td>
                      <td className="p-4">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-bold text-[#0B0A16]">{inv.party?.name}</span>
                          {inv.party?.companyName && (
                            <span className="text-[10px] text-zinc-400 font-medium">{inv.party.companyName}</span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge className={`border-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2 rounded-full ${
                          inv.type === "SALE" 
                            ? "bg-emerald-50 text-emerald-600" 
                            : "bg-zinc-100 text-zinc-700"
                        }`}>
                          {inv.type}
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-mono font-bold text-zinc-500">
                        ₹{inv.totalGst.toFixed(2)}
                      </td>
                      <td className="p-4 text-right font-mono font-black text-[#0B0A16]">
                        ₹{inv.grandTotal.toFixed(2)}
                      </td>
                      <td className="p-4 text-center">
                        <Badge className={`border font-semibold text-[9px] uppercase tracking-wider py-0.5 px-2 rounded-full shadow-none ${statusColors[inv.status]}`}>
                          {inv.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-center">
                        <Link href={`/invoices/${inv.id}`}>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="rounded-lg h-8 px-3 border border-zinc-100 hover:border-zinc-200 bg-zinc-50 hover:bg-white text-zinc-600 flex items-center gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
