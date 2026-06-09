"use client";

import React, { useState } from "react";
import { useInvoices } from "@/hooks/useInvoices";
import { useItems } from "@/hooks/useItems";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/utils";
import { toast } from "sonner";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  IndianRupee,
  FileText,
  Boxes,
  TrendingUp,
  TrendingDown,
  Download,
  FileSpreadsheet,
  BarChart3,
  Clock,
  Receipt,
  ArrowUpRight,
  ArrowDownRight,
  Scale,
  BookOpen,
  CalendarDays,
  Landmark,
  ShieldCheck,
  ChevronDown,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

const PIE_COLORS = ["#7C3AED", "#6D28D9", "#a78bfa", "#c4b5fd", "#ede9fe", "#ddd6fe"];

// ─── Excel Download Helper ───────────────────────────────────────
const downloadExcel = async (endpoint: string, filename: string) => {
  try {
    const res = await api.get(endpoint, { responseType: "blob" });
    const url = window.URL.createObjectURL(new Blob([res.data]));
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    toast.success(`${filename} downloaded!`);
  } catch {
    toast.error("Export failed. Please try again.");
  }
};

// ─── Tab Navigation ──────────────────────────────────────────────
const tabs = [
  { id: "overview",      label: "Overview",         icon: BarChart3   },
  { id: "gstr1",        label: "GSTR-1",           icon: FileText    },
  { id: "gstr3b",       label: "GSTR-3B",          icon: ShieldCheck },
  { id: "pl",           label: "Profit & Loss",    icon: TrendingUp  },
  { id: "balance-sheet",label: "Balance Sheet",    icon: Scale       },
  { id: "day-book",     label: "Day Book",         icon: BookOpen    },
  { id: "aging",        label: "Aging Report",     icon: Clock       },
  { id: "purchases",    label: "Purchase Register",icon: Receipt     },
];

// Stat card helper
const StatCard = ({ label, value, sub, color = "text-[#0B0A16]" }: { label: string; value: string; sub?: string; color?: string }) => (
  <div className="bg-white border border-zinc-100 rounded-xl p-4 shadow-sm">
    <p className="text-xs text-zinc-400 font-medium">{label}</p>
    <p className={`text-xl font-extrabold mt-0.5 ${color}`}>{value}</p>
    {sub && <p className="text-[10px] text-zinc-400 mt-0.5">{sub}</p>}
  </div>
);

// Section card helper
const SectionCard = ({ title, badge, children }: { title: string; badge?: React.ReactNode; children: React.ReactNode }) => (
  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
    <div className="px-5 py-4 border-b border-zinc-50 flex items-center justify-between">
      <h3 className="font-bold text-[#0B0A16] text-sm">{title}</h3>
      {badge}
    </div>
    {children}
  </div>
);

// Loading placeholder
const TabLoading = ({ label }: { label: string }) => (
  <div className="flex items-center justify-center py-20 gap-3 text-zinc-400">
    <Loader2 className="h-5 w-5 animate-spin text-[#7C3AED]" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export default function ReportsPage() {
  const [activeTab, setActiveTab] = useState("overview");
  const [mounted, setMounted] = useState(false);
  const [dayBookDate, setDayBookDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [partyLedgerId, setPartyLedgerId] = useState("");
  React.useEffect(() => { setMounted(true); }, []);

  const { getInvoices } = useInvoices();
  const { data: invoices = [] } = getInvoices();
  const { data: items = [] } = useItems();

  // ── Report API queries ──────────────────────────────────────────
  const { data: gstr1, isLoading: gstr1Loading } = useQuery({
    queryKey: ["report-gstr1"],
    queryFn: async () => { const r = await api.get("/reports/gstr1"); return r.data.data; },
    enabled: activeTab === "gstr1",
  });

  const { data: gstr3b, isLoading: gstr3bLoading } = useQuery({
    queryKey: ["report-gstr3b"],
    queryFn: async () => { const r = await api.get("/reports/gstr3b"); return r.data.data; },
    enabled: activeTab === "gstr3b",
  });

  const { data: pl, isLoading: plLoading } = useQuery({
    queryKey: ["report-pl"],
    queryFn: async () => { const r = await api.get("/reports/pl"); return r.data.data; },
    enabled: activeTab === "pl",
  });

  const { data: balanceSheet, isLoading: bsLoading } = useQuery({
    queryKey: ["report-balance-sheet"],
    queryFn: async () => { const r = await api.get("/reports/balance-sheet"); return r.data.data; },
    enabled: activeTab === "balance-sheet",
  });

  const { data: dayBook, isLoading: dayBookLoading, refetch: refetchDayBook } = useQuery({
    queryKey: ["report-day-book", dayBookDate],
    queryFn: async () => { const r = await api.get(`/reports/day-book?date=${dayBookDate}`); return r.data.data; },
    enabled: activeTab === "day-book",
  });

  const { data: aging, isLoading: agingLoading } = useQuery({
    queryKey: ["report-aging"],
    queryFn: async () => { const r = await api.get("/reports/aging"); return r.data.data; },
    enabled: activeTab === "aging",
  });

  const { data: purchases, isLoading: purchasesLoading } = useQuery({
    queryKey: ["report-purchases"],
    queryFn: async () => { const r = await api.get("/reports/purchases"); return r.data.data; },
    enabled: activeTab === "purchases",
  });

  // ── Overview Metrics ────────────────────────────────────────────
  const saleInvoices = invoices.filter((i) => i.type === "SALE" && i.status !== "CANCELLED");
  const totalRevenue  = saleInvoices.reduce((s, i) => s + i.grandTotal, 0);
  const totalGst      = saleInvoices.reduce((s, i) => s + i.totalGst, 0);
  const outstanding   = invoices.filter((i) => ["SENT","PARTIALLY_PAID"].includes(i.status)).reduce((s, i) => s + i.grandTotal, 0);
  const lowStockCount = items.filter((it) => it.currentStock <= it.lowStockAlert && it.itemType === "PRODUCT").length;

  const salesByDate = saleInvoices.reduce<Record<string, number>>((acc, inv) => {
    const date = formatDate(inv.invoiceDate);
    acc[date] = (acc[date] || 0) + inv.grandTotal;
    return acc;
  }, {});
  const salesChartData = Object.entries(salesByDate)
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-30);

  const statusCounts = invoices.reduce<Record<string, number>>((acc, inv) => {
    acc[inv.status] = (acc[inv.status] || 0) + 1;
    return acc;
  }, {});
  const statusChartData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

  const partyRevenue: Record<string, number> = {};
  saleInvoices.forEach((inv) => {
    const name = (inv as any).party?.name || "Unknown";
    partyRevenue[name] = (partyRevenue[name] || 0) + inv.grandTotal;
  });
  const topParties = Object.entries(partyRevenue)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, revenue]) => ({ name, revenue }));

  return (
    <div className="flex flex-col gap-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">Analytics & Reports</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Financial overview, GST compliance, and business insights.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" className="rounded-xl border-zinc-200 text-xs font-semibold gap-1.5 hover:bg-zinc-50"
            onClick={() => downloadExcel("/reports/export/invoices", `invoices-${Date.now()}.xlsx`)}>
            <FileSpreadsheet className="h-3.5 w-3.5 text-violet-600" /> Export Invoices
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl border-zinc-200 text-xs font-semibold gap-1.5 hover:bg-zinc-50"
            onClick={() => downloadExcel("/reports/export/items", `inventory-${Date.now()}.xlsx`)}>
            <FileSpreadsheet className="h-3.5 w-3.5 text-blue-600" /> Export Inventory
          </Button>
          <Button variant="outline" size="sm" className="rounded-xl border-zinc-200 text-xs font-semibold gap-1.5 hover:bg-zinc-50"
            onClick={() => downloadExcel("/reports/export/gstr1", `GSTR1-${Date.now()}.xlsx`)}>
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" /> GSTR-1 Excel
          </Button>
        </div>
      </div>

      {/* Tab Bar */}
      <div className="flex gap-1 bg-zinc-100/60 rounded-xl p-1 flex-wrap">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold transition-all duration-150 ${
              activeTab === tab.id ? "bg-white text-[#0B0A16] shadow-sm" : "text-zinc-500 hover:text-zinc-700"
            }`}>
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* ── OVERVIEW TAB ── */}
      {activeTab === "overview" && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: "Total Revenue",   value: formatCurrency(totalRevenue), icon: IndianRupee, color: "text-violet-600", bg: "bg-violet-50" },
              { label: "GST Liability",   value: formatCurrency(totalGst),     icon: FileText,    color: "text-blue-600",   bg: "bg-blue-50"   },
              { label: "Outstanding",     value: formatCurrency(outstanding),  icon: TrendingUp,  color: "text-amber-600",  bg: "bg-amber-50"  },
              { label: "Low Stock Items", value: `${lowStockCount} Items`,     icon: Boxes,       color: "text-red-600",    bg: "bg-red-50"    },
            ].map(({ label, value, icon: Icon, color, bg }) => (
              <div key={label} className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4">
                <div className={`h-10 w-10 rounded-lg ${bg} flex items-center justify-center flex-shrink-0`}>
                  <Icon className={`h-5 w-5 ${color}`} />
                </div>
                <div>
                  <p className="text-xs text-zinc-400 font-medium">{label}</p>
                  <p className="text-lg font-extrabold text-[#0B0A16]">{value}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white border border-zinc-100 p-6 rounded-xl shadow-sm">
              <h2 className="text-base font-bold text-[#0B0A16] mb-4">Revenue Trend (Last 30 Days)</h2>
              {mounted ? (
                <ResponsiveContainer width="100%" height={240} minWidth={0}>
                  <AreaChart data={salesChartData.length > 0 ? salesChartData : [{ date: "No data", amount: 0 }]}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#7C3AED" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#7C3AED" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                    <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Revenue"]} />
                    <Area type="monotone" dataKey="amount" stroke="#7C3AED" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              ) : <div className="w-full h-[240px] bg-zinc-50/50 animate-pulse rounded-lg" />}
            </div>

            <div className="bg-white border border-zinc-100 p-6 rounded-xl shadow-sm">
              <h2 className="text-base font-bold text-[#0B0A16] mb-4">Invoice Status</h2>
              {statusChartData.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-zinc-400 text-sm">No invoices yet</div>
              ) : mounted ? (
                <ResponsiveContainer width="100%" height={200} minWidth={0}>
                  <PieChart>
                    <Pie data={statusChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value" nameKey="name">
                      {statusChartData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                    </Pie>
                    <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs text-zinc-600">{v}</span>} />
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : <div className="w-full h-[200px] bg-zinc-50/50 animate-pulse rounded-lg" />}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-zinc-100 p-6 rounded-xl shadow-sm">
              <h2 className="text-base font-bold text-[#0B0A16] mb-4">Top Revenue Parties</h2>
              {topParties.length === 0 ? (
                <div className="flex items-center justify-center h-40 text-zinc-400 text-sm">No data available</div>
              ) : mounted ? (
                <ResponsiveContainer width="100%" height={220} minWidth={0}>
                  <BarChart data={topParties} layout="vertical" margin={{ left: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                    <XAxis type="number" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                    <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} width={80} />
                    <Tooltip formatter={(v) => [`₹${Number(v).toLocaleString("en-IN")}`, "Revenue"]} />
                    <Bar dataKey="revenue" fill="#7C3AED" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : <div className="w-full h-[220px] bg-zinc-50/50 animate-pulse rounded-lg" />}
            </div>

            <div className="bg-white border border-zinc-100 p-6 rounded-xl shadow-sm">
              <h2 className="text-base font-bold text-[#0B0A16] mb-4">GST Summary</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-xs text-zinc-400 uppercase font-semibold border-b border-zinc-100">
                    <th className="py-2 text-left">Component</th>
                    <th className="py-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: "Total Taxable Value",     value: saleInvoices.reduce((s, i) => s + i.subtotal, 0) },
                    { label: "Total Output GST",        value: saleInvoices.reduce((s, i) => s + i.totalGst, 0) },
                    { label: "Total Invoice Value",     value: saleInvoices.reduce((s, i) => s + i.grandTotal, 0) },
                    { label: "Outstanding Receivables", value: outstanding },
                  ].map(({ label, value }) => (
                    <tr key={label} className="border-b border-zinc-50">
                      <td className="py-3 text-zinc-600">{label}</td>
                      <td className="py-3 text-right font-bold text-[#0B0A16]">{formatCurrency(value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* ── GSTR-1 TAB ── */}
      {activeTab === "gstr1" && (
        <div className="space-y-6">
          {gstr1Loading ? <TabLoading label="Loading GSTR-1 data..." /> : !gstr1 ? null : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: "Taxable Value", value: formatCurrency(gstr1.totals.taxableValue) },
                  { label: "IGST",          value: formatCurrency(gstr1.totals.igst) },
                  { label: "CGST",          value: formatCurrency(gstr1.totals.cgst) },
                  { label: "SGST",          value: formatCurrency(gstr1.totals.sgst) },
                ].map(({ label, value }) => <StatCard key={label} label={label} value={value} />)}
              </div>

              <SectionCard title={`B2B Invoices (${gstr1.b2b.length})`} badge={<Badge className="bg-blue-50 text-blue-700 border-blue-100 text-[10px]">Registered</Badge>}>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                      <th className="p-3 text-left">GSTIN</th><th className="p-3 text-left">Name</th>
                      <th className="p-3 text-left">Invoice #</th><th className="p-3 text-right">Taxable</th>
                      <th className="p-3 text-right">IGST</th><th className="p-3 text-right">CGST</th>
                      <th className="p-3 text-right">SGST</th><th className="p-3 text-right">Total</th>
                    </tr></thead>
                    <tbody>
                      {gstr1.b2b.length === 0
                        ? <tr><td colSpan={8} className="p-4 text-center text-zinc-400">No B2B invoices in this period</td></tr>
                        : gstr1.b2b.map((row: any, i: number) => (
                          <tr key={i} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                            <td className="p-3 font-mono text-[10px] text-zinc-500">{row.gstin}</td>
                            <td className="p-3 font-semibold text-zinc-700">{row.name}</td>
                            <td className="p-3 font-mono text-[#7C3AED] font-bold">{row.invNo}</td>
                            <td className="p-3 text-right font-mono">{formatCurrency(row.taxable)}</td>
                            <td className="p-3 text-right font-mono">{formatCurrency(row.igst)}</td>
                            <td className="p-3 text-right font-mono">{formatCurrency(row.cgst)}</td>
                            <td className="p-3 text-right font-mono">{formatCurrency(row.sgst)}</td>
                            <td className="p-3 text-right font-bold font-mono">{formatCurrency(row.invVal)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>

              <SectionCard title="HSN-wise Summary">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                      <th className="p-3 text-left">HSN/SAC</th><th className="p-3 text-left">Description</th>
                      <th className="p-3 text-left">UOM</th><th className="p-3 text-right">Qty</th>
                      <th className="p-3 text-right">Taxable Value</th><th className="p-3 text-right">Total GST</th>
                    </tr></thead>
                    <tbody>
                      {gstr1.hsnSummary.map((row: any, i: number) => (
                        <tr key={i} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                          <td className="p-3 font-mono font-bold text-zinc-500">{row.hsn}</td>
                          <td className="p-3 text-zinc-700">{row.desc}</td>
                          <td className="p-3 text-zinc-500">{row.uom}</td>
                          <td className="p-3 text-right font-mono">{row.qty}</td>
                          <td className="p-3 text-right font-mono">{formatCurrency(row.taxable)}</td>
                          <td className="p-3 text-right font-mono">{formatCurrency(row.igst + row.cgst + row.sgst)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </>
          )}
        </div>
      )}

      {/* ── GSTR-3B TAB ── */}
      {activeTab === "gstr3b" && (
        <div className="space-y-6">
          {gstr3bLoading ? <TabLoading label="Computing GSTR-3B..." /> : !gstr3b ? null : (
            <>
              <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex items-center gap-3">
                <ShieldCheck className="h-5 w-5 text-violet-600 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-violet-800">GSTR-3B Monthly Summary</p>
                  <p className="text-[11px] text-violet-600 mt-0.5">Period: {gstr3b.period} · Net tax payable after ITC set-off</p>
                </div>
              </div>

              {/* Net Tax Payable hero */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border-2 border-violet-200 rounded-xl p-5 shadow-sm col-span-1 flex flex-col items-center justify-center text-center">
                  <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Net Tax Payable</p>
                  <p className={`text-3xl font-black mt-1 ${gstr3b.netTaxPayable > 0 ? "text-red-600" : "text-emerald-600"}`}>
                    {formatCurrency(gstr3b.netTaxPayable)}
                  </p>
                  <p className="text-[10px] text-zinc-400 mt-1">After ITC deduction</p>
                </div>
                <StatCard label="Total GST Liability" value={formatCurrency(gstr3b.summary.totalLiability)} />
                <StatCard label="Total ITC Available" value={formatCurrency(gstr3b.summary.totalITC)} color="text-emerald-600" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* 3.1 Outward Supplies */}
                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-5">
                  <h3 className="font-bold text-[#0B0A16] text-sm mb-4">3.1 — Outward Taxable Supplies</h3>
                  <div className="space-y-3">
                    {[
                      { label: "B2B Taxable (Registered)",   value: gstr3b.outward.taxableB2B },
                      { label: "B2C Taxable (Unregistered)", value: gstr3b.outward.taxableB2C },
                      { label: "Total Taxable Value",        value: gstr3b.outward.totalTaxable, bold: true },
                    ].map(({ label, value, bold }) => (
                      <div key={label} className={`flex items-center justify-between py-2 border-b border-zinc-50 ${bold ? "border-t border-zinc-200 mt-2 pt-3" : ""}`}>
                        <span className={`text-sm ${bold ? "font-bold text-[#0B0A16]" : "text-zinc-600"}`}>{label}</span>
                        <span className={`font-mono font-bold text-sm ${bold ? "text-[#0B0A16]" : "text-zinc-700"}`}>{formatCurrency(value)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {[
                      { l: "IGST", v: gstr3b.outward.igst },
                      { l: "CGST", v: gstr3b.outward.cgst },
                      { l: "SGST", v: gstr3b.outward.sgst },
                    ].map(({ l, v }) => (
                      <div key={l} className="bg-red-50 rounded-lg p-3 text-center">
                        <p className="text-[10px] font-bold text-red-400 uppercase">{l}</p>
                        <p className="font-bold text-red-700 text-sm mt-0.5">{formatCurrency(v)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 4. ITC Available */}
                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-5">
                  <h3 className="font-bold text-[#0B0A16] text-sm mb-4">4 — Input Tax Credit (ITC) Available</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-zinc-50">
                      <span className="text-sm text-zinc-600">ITC from Purchases</span>
                      <span className="font-mono font-bold text-sm text-emerald-700">{formatCurrency(gstr3b.itc.totalITC)}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-zinc-200 mt-2 pt-3">
                      <span className="text-sm font-bold text-[#0B0A16]">Total ITC Eligible</span>
                      <span className="font-mono font-black text-emerald-600 text-sm">{formatCurrency(gstr3b.itc.totalITC)}</span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {[
                      { l: "IGST", v: gstr3b.itc.igst },
                      { l: "CGST", v: gstr3b.itc.cgst },
                      { l: "SGST", v: gstr3b.itc.sgst },
                    ].map(({ l, v }) => (
                      <div key={l} className="bg-emerald-50 rounded-lg p-3 text-center">
                        <p className="text-[10px] font-bold text-emerald-500 uppercase">{l}</p>
                        <p className="font-bold text-emerald-700 text-sm mt-0.5">{formatCurrency(v)}</p>
                      </div>
                    ))}
                  </div>
                  <div className={`mt-5 p-4 rounded-xl border ${gstr3b.netTaxPayable > 0 ? "bg-red-50 border-red-100" : "bg-emerald-50 border-emerald-100"}`}>
                    <p className="text-xs font-semibold text-zinc-500">Net Tax Payable (Liability − ITC)</p>
                    <p className={`text-2xl font-black mt-1 ${gstr3b.netTaxPayable > 0 ? "text-red-600" : "text-emerald-600"}`}>
                      {formatCurrency(gstr3b.netTaxPayable)}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── P&L TAB ── */}
      {activeTab === "pl" && (
        <div className="space-y-6">
          {plLoading ? <TabLoading label="Calculating P&L..." /> : !pl ? null : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B0A16] text-base mb-1">Profit & Loss Statement</h3>
                <p className="text-xs text-zinc-400 mb-5">{pl.period}</p>
                <div className="space-y-3">
                  {[
                    { label: "Revenue from Sales",  value: pl.revenue,      highlight: false, up: true  },
                    { label: "Cost of Goods Sold",  value: -pl.cogs,        highlight: false, up: false },
                    { label: "Gross Profit",        value: pl.grossProfit,  highlight: true,  up: pl.grossProfit >= 0 },
                    { label: "Operating Expenses",  value: -pl.expenses,    highlight: false, up: false },
                    { label: "Net Profit / (Loss)", value: pl.netProfit,    highlight: true,  up: pl.netProfit >= 0  },
                  ].map(({ label, value, highlight, up }) => (
                    <div key={label} className={`flex items-center justify-between py-2.5 border-b border-zinc-50 ${highlight ? "border-t border-[#0B0A16]/10 mt-2 pt-3" : ""}`}>
                      <span className={`text-sm ${highlight ? "font-bold text-[#0B0A16]" : "text-zinc-600"}`}>{label}</span>
                      <div className="flex items-center gap-1.5">
                        {up ? <ArrowUpRight className="h-3.5 w-3.5 text-emerald-500" /> : <ArrowDownRight className="h-3.5 w-3.5 text-red-400" />}
                        <span className={`font-mono font-bold text-sm ${highlight ? (value >= 0 ? "text-emerald-600" : "text-red-600") : "text-zinc-700"}`}>
                          {formatCurrency(Math.abs(value))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-zinc-50 rounded-xl text-xs text-zinc-500">
                  Net Profit Margin: <strong className={pl.netProfit >= 0 ? "text-emerald-600" : "text-red-600"}>{pl.margin}%</strong>
                </div>
              </div>
              <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
                <h3 className="font-bold text-[#0B0A16] text-base mb-4">Expense Breakdown</h3>
                {pl.expenseBreakdown.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-zinc-400 text-sm gap-2">
                    <TrendingDown className="h-8 w-8 text-zinc-200" />
                    <p>No expenses recorded yet.</p>
                    <a href="/expenses" className="text-[#7C3AED] font-semibold text-xs hover:underline">Add Expenses →</a>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pl.expenseBreakdown.map((e: any) => (
                      <div key={e.category} className="flex items-center justify-between">
                        <span className="text-sm text-zinc-600">{e.category}</span>
                        <span className="font-mono font-bold text-zinc-700">{formatCurrency(e.total)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── BALANCE SHEET TAB ── */}
      {activeTab === "balance-sheet" && (
        <div className="space-y-6">
          {bsLoading ? <TabLoading label="Building Balance Sheet..." /> : !balanceSheet ? null : (
            <>
              <div className="bg-violet-50 border border-violet-100 rounded-xl p-4 flex items-center gap-3">
                <Scale className="h-5 w-5 text-violet-600 flex-shrink-0" />
                <div>
                  <p className="text-xs font-bold text-violet-800">Balance Sheet</p>
                  <p className="text-[11px] text-violet-600 mt-0.5">As of {balanceSheet.asOf}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <StatCard label="Total Assets"      value={formatCurrency(balanceSheet.assets.total)}      color="text-violet-700" />
                <StatCard label="Total Liabilities" value={formatCurrency(balanceSheet.liabilities.total)} color="text-red-600" />
                <StatCard label="Net Equity"        value={formatCurrency(balanceSheet.equity.total)}      color={balanceSheet.equity.total >= 0 ? "text-emerald-600" : "text-red-600"} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Assets */}
                <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <div className="h-7 w-7 rounded-lg bg-violet-50 flex items-center justify-center">
                      <ArrowUpRight className="h-4 w-4 text-violet-600" />
                    </div>
                    <h3 className="font-bold text-[#0B0A16] text-sm">Assets</h3>
                    <span className="ml-auto font-bold text-violet-700">{formatCurrency(balanceSheet.assets.total)}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-zinc-50">
                      <div>
                        <p className="text-sm text-zinc-600">Cash & Bank</p>
                        <div className="mt-1 space-y-0.5">
                          {balanceSheet.assets.bankAccounts.map((a: any, i: number) => (
                            <p key={i} className="text-[10px] text-zinc-400 pl-2">· {a.name}: {formatCurrency(a.balance)}</p>
                          ))}
                        </div>
                      </div>
                      <span className="font-mono font-bold text-zinc-700 text-sm">{formatCurrency(balanceSheet.assets.cashAndBank)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-zinc-50">
                      <span className="text-sm text-zinc-600">Inventory (Stock Value)</span>
                      <span className="font-mono font-bold text-zinc-700 text-sm">{formatCurrency(balanceSheet.assets.stockValue)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-zinc-50">
                      <span className="text-sm text-zinc-600">Accounts Receivable</span>
                      <span className="font-mono font-bold text-zinc-700 text-sm">{formatCurrency(balanceSheet.assets.receivables)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-t border-zinc-200 mt-1">
                      <span className="text-sm font-bold text-[#0B0A16]">Total Assets</span>
                      <span className="font-mono font-black text-violet-700 text-sm">{formatCurrency(balanceSheet.assets.total)}</span>
                    </div>
                  </div>
                </div>

                {/* Liabilities + Equity */}
                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-7 w-7 rounded-lg bg-red-50 flex items-center justify-center">
                        <ArrowDownRight className="h-4 w-4 text-red-500" />
                      </div>
                      <h3 className="font-bold text-[#0B0A16] text-sm">Liabilities</h3>
                      <span className="ml-auto font-bold text-red-600">{formatCurrency(balanceSheet.liabilities.total)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-zinc-50">
                      <span className="text-sm text-zinc-600">Accounts Payable (Outstanding)</span>
                      <span className="font-mono font-bold text-red-600 text-sm">{formatCurrency(balanceSheet.liabilities.payables)}</span>
                    </div>
                    <div className="flex justify-between py-2 border-t border-zinc-200 mt-1">
                      <span className="text-sm font-bold text-[#0B0A16]">Total Liabilities</span>
                      <span className="font-mono font-black text-red-600 text-sm">{formatCurrency(balanceSheet.liabilities.total)}</span>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-7 w-7 rounded-lg bg-emerald-50 flex items-center justify-center">
                        <Scale className="h-4 w-4 text-emerald-600" />
                      </div>
                      <h3 className="font-bold text-[#0B0A16] text-sm">Equity</h3>
                    </div>
                    <div className="flex justify-between py-2 border-b border-zinc-50">
                      <span className="text-sm text-zinc-600">Retained Earnings</span>
                      <span className={`font-mono font-bold text-sm ${balanceSheet.equity.retainedEarnings >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {formatCurrency(balanceSheet.equity.retainedEarnings)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-t border-zinc-200 mt-1">
                      <span className="text-sm font-bold text-[#0B0A16]">Total Equity</span>
                      <span className={`font-mono font-black text-sm ${balanceSheet.equity.total >= 0 ? "text-emerald-600" : "text-red-600"}`}>
                        {formatCurrency(balanceSheet.equity.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ── DAY BOOK TAB ── */}
      {activeTab === "day-book" && (
        <div className="space-y-5">
          {/* Date picker */}
          <div className="flex items-center gap-3 bg-white border border-zinc-100 rounded-xl p-3 shadow-sm w-fit">
            <CalendarDays className="h-4 w-4 text-zinc-400" />
            <Input
              type="date"
              value={dayBookDate}
              onChange={(e) => setDayBookDate(e.target.value)}
              className="h-8 border-zinc-200 focus:border-[#7C3AED] rounded-lg text-sm w-40"
            />
            <Button size="sm" className="h-8 bg-[#7C3AED] hover:bg-[#6D28D9] text-white rounded-lg text-xs font-semibold px-3"
              onClick={() => refetchDayBook()}>
              Load
            </Button>
          </div>

          {dayBookLoading ? <TabLoading label="Loading Day Book..." /> : !dayBook ? null : (
            <>
              {/* Summary bar */}
              <div className="grid grid-cols-3 gap-4">
                <StatCard label="Total Inflows"  value={formatCurrency(dayBook.summary.totalInflows)}  color="text-emerald-600" sub={dayBook.date} />
                <StatCard label="Total Outflows" value={formatCurrency(dayBook.summary.totalOutflows)} color="text-red-600" />
                <StatCard label="Net Day Surplus" value={formatCurrency(dayBook.summary.net)}
                  color={dayBook.summary.net >= 0 ? "text-violet-700" : "text-red-600"} />
              </div>

              {/* Invoices */}
              {dayBook.invoices.length > 0 && (
                <SectionCard title={`Invoices (${dayBook.invoices.length})`} badge={<Badge className="bg-violet-50 text-violet-700 border-violet-100 text-[10px]">Sales & Purchases</Badge>}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                        <th className="p-3 text-left">Invoice #</th><th className="p-3 text-left">Party</th>
                        <th className="p-3 text-left">Type</th><th className="p-3 text-left">Status</th>
                        <th className="p-3 text-right">Amount</th>
                      </tr></thead>
                      <tbody>
                        {dayBook.invoices.map((inv: any) => (
                          <tr key={inv.id} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                            <td className="p-3 font-mono text-[#7C3AED] font-bold">{inv.number}</td>
                            <td className="p-3 text-zinc-700 font-semibold">{inv.party || "—"}</td>
                            <td className="p-3">
                              <Badge className={`text-[9px] font-bold ${inv.type === "SALE" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : "bg-blue-50 text-blue-700 border-blue-100"}`}>
                                {inv.type}
                              </Badge>
                            </td>
                            <td className="p-3 text-zinc-500">{inv.status}</td>
                            <td className={`p-3 text-right font-bold font-mono ${inv.type === "SALE" ? "text-emerald-700" : "text-red-600"}`}>
                              {inv.type === "SALE" ? "+" : "-"}{formatCurrency(inv.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>
              )}

              {/* Expenses */}
              {dayBook.expenses.length > 0 && (
                <SectionCard title={`Expenses (${dayBook.expenses.length})`} badge={<Badge className="bg-red-50 text-red-700 border-red-100 text-[10px]">Outflows</Badge>}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                        <th className="p-3 text-left">Code</th><th className="p-3 text-left">Category</th>
                        <th className="p-3 text-left">Description</th><th className="p-3 text-left">Mode</th>
                        <th className="p-3 text-right">Amount</th>
                      </tr></thead>
                      <tbody>
                        {dayBook.expenses.map((e: any) => (
                          <tr key={e.id} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                            <td className="p-3 font-mono text-zinc-500 font-bold">{e.code}</td>
                            <td className="p-3 text-zinc-700 font-semibold">{e.category}</td>
                            <td className="p-3 text-zinc-500">{e.description || "—"}</td>
                            <td className="p-3 text-zinc-500">{e.paymentMode}</td>
                            <td className="p-3 text-right font-bold font-mono text-red-600">-{formatCurrency(e.amount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>
              )}

              {/* Bank Transactions */}
              {dayBook.bankTransactions.length > 0 && (
                <SectionCard title={`Bank Transactions (${dayBook.bankTransactions.length})`} badge={<Badge className="bg-blue-50 text-blue-700 border-blue-100 text-[10px]">Cash & Bank</Badge>}>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                        <th className="p-3 text-left">Account</th><th className="p-3 text-left">Type</th>
                        <th className="p-3 text-left">Description</th><th className="p-3 text-left">Reference</th>
                        <th className="p-3 text-right">Amount</th>
                      </tr></thead>
                      <tbody>
                        {dayBook.bankTransactions.map((t: any) => (
                          <tr key={t.id} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                            <td className="p-3 text-zinc-700 font-semibold">{t.account}</td>
                            <td className="p-3">
                              <Badge className={`text-[9px] font-bold ${t.type === "CREDIT" ? "bg-emerald-50 text-emerald-700 border-emerald-100" : t.type === "DEBIT" ? "bg-red-50 text-red-700 border-red-100" : "bg-blue-50 text-blue-700 border-blue-100"}`}>
                                {t.type}
                              </Badge>
                            </td>
                            <td className="p-3 text-zinc-500">{t.description || "—"}</td>
                            <td className="p-3 font-mono text-zinc-400">{t.reference || "—"}</td>
                            <td className={`p-3 text-right font-bold font-mono ${t.type === "CREDIT" ? "text-emerald-700" : "text-red-600"}`}>
                              {t.type === "CREDIT" ? "+" : "-"}{formatCurrency(t.amount)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </SectionCard>
              )}

              {dayBook.invoices.length === 0 && dayBook.expenses.length === 0 && dayBook.bankTransactions.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-400">
                  <BookOpen className="h-12 w-12 text-zinc-200" />
                  <p className="font-semibold text-sm">No transactions on {dayBook.date}</p>
                  <p className="text-xs">Try selecting a different date.</p>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ── AGING TAB ── */}
      {activeTab === "aging" && (
        <div className="space-y-4">
          {agingLoading ? <TabLoading label="Loading aging report..." /> : !aging ? null : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {Object.entries(aging.summary).map(([bucket, data]: [string, any]) => (
                  <div key={bucket} className={`bg-white border rounded-xl p-4 shadow-sm ${bucket === "90+" ? "border-red-100" : bucket === "61-90" ? "border-orange-100" : "border-zinc-100"}`}>
                    <p className="text-[10px] text-zinc-400 font-bold uppercase">{bucket === "current" ? "Current" : `${bucket} days`}</p>
                    <p className={`text-base font-extrabold mt-1 ${bucket === "90+" ? "text-red-600" : bucket === "61-90" ? "text-orange-600" : "text-[#0B0A16]"}`}>
                      {formatCurrency(data.amount)}
                    </p>
                    <p className="text-xs text-zinc-400">{data.count} invoice{data.count !== 1 ? "s" : ""}</p>
                  </div>
                ))}
              </div>
              <SectionCard title="Open Receivables">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                      <th className="p-3 text-left">Invoice #</th><th className="p-3 text-left">Party</th>
                      <th className="p-3 text-left">Due Date</th><th className="p-3 text-center">Days Overdue</th>
                      <th className="p-3 text-right">Amount</th>
                    </tr></thead>
                    <tbody>
                      {[...aging.buckets.d30, ...aging.buckets.d60, ...aging.buckets.d90, ...aging.buckets.over90]
                        .sort((a: any, b: any) => b.daysOverdue - a.daysOverdue)
                        .map((inv: any) => (
                          <tr key={inv.id} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                            <td className="p-3 font-mono text-[#7C3AED] font-bold">{inv.invoiceNumber}</td>
                            <td className="p-3 text-zinc-700 font-semibold">{inv.party?.name}</td>
                            <td className="p-3 text-zinc-500">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString("en-IN") : "—"}</td>
                            <td className="p-3 text-center">
                              <Badge className={`text-[9px] font-bold ${inv.daysOverdue > 90 ? "bg-red-50 text-red-700 border-red-100" : inv.daysOverdue > 60 ? "bg-orange-50 text-orange-700 border-orange-100" : "bg-amber-50 text-amber-700 border-amber-100"}`}>
                                {inv.daysOverdue}d
                              </Badge>
                            </td>
                            <td className="p-3 text-right font-bold font-mono">{formatCurrency(inv.grandTotal)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </>
          )}
        </div>
      )}

      {/* ── PURCHASES TAB ── */}
      {activeTab === "purchases" && (
        <div className="space-y-4">
          {purchasesLoading ? <TabLoading label="Loading purchase register..." /> : !purchases ? null : (
            <>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <StatCard label="Total Purchases" value={formatCurrency(purchases.totals.totalPurchases)} />
                <StatCard label="Total Input GST"  value={formatCurrency(purchases.totals.totalGst)} />
                <StatCard label="Purchase Bills"   value={`${purchases.totals.count} Bills`} />
              </div>
              <SectionCard title="Purchase Register">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead><tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                      <th className="p-3 text-left">Invoice #</th><th className="p-3 text-left">Supplier</th>
                      <th className="p-3 text-left">Date</th><th className="p-3 text-right">Taxable</th>
                      <th className="p-3 text-right">GST</th><th className="p-3 text-right">Total</th>
                    </tr></thead>
                    <tbody>
                      {purchases.purchases.map((p: any) => (
                        <tr key={p.id} className="border-b border-zinc-50 hover:bg-zinc-50/60">
                          <td className="p-3 font-mono text-[#7C3AED] font-bold">{p.invoiceNumber}</td>
                          <td className="p-3 text-zinc-700 font-semibold">{p.party?.name}</td>
                          <td className="p-3 text-zinc-500">{new Date(p.invoiceDate).toLocaleDateString("en-IN")}</td>
                          <td className="p-3 text-right font-mono">{formatCurrency(p.subtotal)}</td>
                          <td className="p-3 text-right font-mono">{formatCurrency(p.totalGst)}</td>
                          <td className="p-3 text-right font-bold font-mono">{formatCurrency(p.grandTotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </SectionCard>
            </>
          )}
        </div>
      )}
    </div>
  );
}
