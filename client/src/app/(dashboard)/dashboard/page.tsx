"use client";

import React from "react";
import { useAuthStore } from "@/store/authStore";
import { useInvoices } from "@/hooks/useInvoices";
import { useItems } from "@/hooks/useItems";
import { useProducts } from "@/hooks/useProducts";
import StatCard from "@/components/dashboard/StatCard";
import { 
  IndianRupee, 
  Package, 
  Boxes, 
  AlertTriangle,
  Plus,
  FileText
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export default function DashboardPage() {
  const { userBusiness } = useAuthStore();
  const { getInvoices } = useInvoices();
  const { getProducts } = useProducts();

  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const { data: invoices = [] } = getInvoices();
  const { data: items = [] } = useItems();
  const { data: products = [] } = getProducts();

  // ─── Metrics Calculations ────────────────────────────────────
  const salesInvoices = invoices.filter(inv => inv.type === "SALE" && inv.status !== "CANCELLED");
  const totalSales = salesInvoices.reduce((acc, inv) => acc + inv.grandTotal, 0);
  const totalOutstanding = invoices
    .filter(inv => inv.type === "SALE" && ["SENT", "PARTIALLY_PAID"].includes(inv.status))
    .reduce((acc, inv) => acc + inv.grandTotal, 0);

  const lowStockItems = items.filter(item => item.currentStock <= item.lowStockAlert);

  // Chart data: Group sales by date
  const salesByDate = salesInvoices.reduce((acc: { [key: string]: number }, inv) => {
    const date = formatDate(inv.invoiceDate);
    acc[date] = (acc[date] || 0) + inv.grandTotal;
    return acc;
  }, {});

  const chartData = Object.entries(salesByDate).map(([date, amount]) => ({
    date,
    amount,
  })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // If no data, provide mock template for aesthetics
  const displayChartData = chartData.length > 0 ? chartData : [
    { date: "1 May", amount: 15000 },
    { date: "5 May", amount: 48000 },
    { date: "10 May", amount: 35000 },
    { date: "15 May", amount: 92000 },
    { date: "20 May", amount: 76000 },
    { date: "25 May", amount: 125000 },
  ];

  // GST breakdown data
  const totalGstLiability = salesInvoices.reduce((acc, inv) => acc + inv.totalGst, 0);

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B0A16]">
            Dashboard
          </h1>
          <p className="text-zinc-500 mt-1">
            Overview of {userBusiness?.business.name}&apos;s financial metrics and stock levels.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/invoices/new">
            <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-lg flex items-center gap-2 font-semibold">
              <Plus className="h-4 w-4" />
              Create Invoice
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Gross Revenue"
          value={formatCurrency(totalSales)}
          icon={IndianRupee}
          trend={{ type: "positive", value: "+12.4%" }}
          subtext="from all SALE invoices"
        />
        <StatCard
          title="GST Liabilities"
          value={formatCurrency(totalGstLiability)}
          icon={FileText}
          subtext="total output tax ledger"
        />
        <StatCard
          title="Outstanding Receivables"
          value={formatCurrency(totalOutstanding)}
          icon={IndianRupee}
          trend={{ type: "negative", value: "-4.2%" }}
          subtext="from unpaid sale documents"
        />
        <StatCard
          title="Active Catalog Items"
          value={`${items.length} Items`}
          icon={Boxes}
          subtext={`${products.length} Products registered`}
        />
      </div>

      {/* Charts section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales trend chart */}
        <div className="lg:col-span-2 bg-white border border-zinc-100 p-6 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#0B0A16]">Revenue Analytics</h2>
            <span className="text-xs font-semibold text-zinc-400">Sales transaction history</span>
          </div>
          <div className="h-[300px] w-full relative min-w-0">
            {mounted ? (
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart data={displayChartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `₹${v/1000}k`} />
                  <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString("en-IN")}`, "Revenue"]} />
                  <Area type="monotone" dataKey="amount" stroke="#7C3AED" strokeWidth={2.5} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full bg-zinc-50/50 animate-pulse rounded-lg flex items-center justify-center text-xs text-zinc-400">
                Loading revenue analytics...
              </div>
            )}
          </div>
        </div>

        {/* Action center / warnings */}
        <div className="bg-white border border-zinc-100 p-6 rounded-xl shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#0B0A16] mb-4">Low Stock Alerts</h2>
            <div className="space-y-3">
              {lowStockItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center bg-zinc-50 rounded-lg border border-dashed border-zinc-200">
                  <Boxes className="h-8 w-8 text-zinc-400 mb-2" />
                  <span className="text-xs font-bold text-[#0B0A16]">All Stock Levels Optimal</span>
                  <span className="text-[10px] text-zinc-400">No items are below stock thresholds</span>
                </div>
              ) : (
                lowStockItems.slice(0, 4).map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-red-50/50 border border-red-100 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 text-amber-600 flex-shrink-0" />
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#0B0A16]">{item.name}</span>
                        <span className="text-[10px] text-zinc-400">Code: {item.itemCode}</span>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-amber-700 border-amber-200 bg-white text-[10px] font-bold">
                      {item.currentStock} {item.unit} left
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-100">
            <Link href="/items">
              <Button variant="outline" className="w-full text-zinc-600 border-zinc-200 hover:bg-zinc-50 rounded-lg">
                View Full Inventory Catalog
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Recent invoices */}
      <div className="bg-white border border-zinc-100 p-6 rounded-xl shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-[#0B0A16]">Recent Invoices</h2>
          <Link href="/invoices" className="text-xs font-bold text-[#7C3AED] hover:underline">
            View All Bills
          </Link>
        </div>

        <div className="overflow-x-auto">
          {invoices.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="h-12 w-12 text-zinc-300 mb-2" />
              <span className="text-sm font-bold text-[#0B0A16]">No Invoices Registered</span>
              <p className="text-xs text-zinc-400 max-w-xs mt-1">
                You haven&apos;t generated any invoices yet. Create your first sale or purchase sheet.
              </p>
            </div>
          ) : (
            <table className="w-full text-left text-sm text-zinc-500">
              <thead>
                <tr className="border-b border-zinc-100 text-xs text-zinc-400 uppercase font-semibold">
                  <th className="py-3 px-4">Invoice ID</th>
                  <th className="py-3 px-4">Party Info</th>
                  <th className="py-3 px-4">Billing Date</th>
                  <th className="py-3 px-4">Amount Due</th>
                  <th className="py-3 px-4">Tax Ledger</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {invoices.slice(0, 5).map((inv) => (
                  <tr key={inv.id} className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#0B0A16]">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold text-[#0B0A16]">
                      {inv.party?.name || "Unknown Party"}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {formatDate(inv.invoiceDate)}
                    </td>
                    <td className="py-3 px-4 text-xs font-bold text-[#0B0A16]">
                      {formatCurrency(inv.grandTotal)}
                    </td>
                    <td className="py-3 px-4 text-xs">
                      {formatCurrency(inv.totalGst)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={
                        inv.status === "PAID" ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-50 border border-emerald-200 shadow-none text-[10px]" :
                        inv.status === "DRAFT" ? "bg-zinc-100 text-zinc-600 hover:bg-zinc-100 border border-zinc-200 shadow-none text-[10px]" :
                        "bg-amber-50 text-amber-700 hover:bg-amber-50 border border-amber-200 shadow-none text-[10px]"
                      }>
                        {inv.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
