"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { format } from "date-fns";
import {
  Receipt,
  Plus,
  Trash2,
  Loader2,
  TrendingDown,
  Filter,
  Download,
  IndianRupee,
  Tag,
  Calendar,
  CreditCard,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// ─── Types ───────────────────────────────────────────────────────
interface Expense {
  id: string;
  expenseCode: string;
  amount: number;
  category: string;
  description?: string;
  expenseDate: string;
  paymentMode: string;
  reference?: string;
}

const CATEGORIES = [
  "Rent", "Salary", "Utilities", "Internet", "Travel", "Fuel",
  "Stationery", "Marketing", "Repairs", "Taxes", "Insurance",
  "Professional Fees", "Miscellaneous",
];

const PAYMENT_MODES = ["CASH", "BANK", "UPI", "CARD", "CHEQUE"];

const categoryColors: Record<string, string> = {
  Rent: "bg-purple-50 text-purple-700 border-purple-100",
  Salary: "bg-blue-50 text-blue-700 border-blue-100",
  Utilities: "bg-yellow-50 text-yellow-700 border-yellow-100",
  Travel: "bg-sky-50 text-sky-700 border-sky-100",
  Marketing: "bg-pink-50 text-pink-700 border-pink-100",
  default: "bg-zinc-50 text-zinc-600 border-zinc-100",
};

const getCategoryColor = (cat: string) => categoryColors[cat] || categoryColors.default;

// ─── Page ────────────────────────────────────────────────────────
export default function ExpensesPage() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState("");

  const [form, setForm] = useState({
    amount: "",
    category: "",
    description: "",
    expenseDate: format(new Date(), "yyyy-MM-dd"),
    paymentMode: "CASH",
    reference: "",
  });

  // ─── Queries ─────────────────────────────────────────────────
  const { data: expenses = [], isLoading } = useQuery({
    queryKey: ["expenses", filterCategory],
    queryFn: async () => {
      const params = filterCategory ? `?category=${filterCategory}` : "";
      const res = await api.get(`/expenses${params}`);
      return res.data.data as Expense[];
    },
  });

  const { data: summary } = useQuery({
    queryKey: ["expenses-summary"],
    queryFn: async () => {
      const res = await api.get("/expenses/summary");
      return res.data.data as { total: number; byCategory: { category: string; total: number; count: number }[] };
    },
  });

  // ─── Mutations ───────────────────────────────────────────────
  const createMutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const res = await api.post("/expenses", { ...data, amount: parseFloat(data.amount) });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["expenses-summary"] });
      toast.success("Expense recorded successfully!");
      setIsOpen(false);
      setForm({ amount: "", category: "", description: "", expenseDate: format(new Date(), "yyyy-MM-dd"), paymentMode: "CASH", reference: "" });
    },
    onError: (err: any) => toast.error(err.response?.data?.message || "Failed to record expense"),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => { await api.delete(`/expenses/${id}`); },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["expenses-summary"] });
      toast.success("Expense deleted");
    },
    onError: () => toast.error("Failed to delete expense"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount || !form.category) {
      toast.error("Amount and category are required");
      return;
    }
    createMutation.mutate(form);
  };

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest font-mono">
            Financial Management
          </span>
          <h1 className="text-2xl font-bold text-[#0B0A16]">Expense Tracker</h1>
          <p className="text-zinc-500 text-sm mt-0.5">Record and categorize your business operating expenses.</p>
        </div>
        <Button
          onClick={() => setIsOpen(true)}
          className="rounded-xl bg-[#0B0A16] hover:bg-[#0B0A16]/90 text-white font-bold h-10 px-5 gap-2 shadow-md"
        >
          <Plus className="h-4 w-4" />
          Add Expense
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="col-span-2 md:col-span-1 bg-zinc-900 border border-zinc-800 text-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <IndianRupee className="h-4 w-4 text-zinc-400" />
            <span className="text-xs font-semibold text-zinc-400">Total Expenses</span>
          </div>
          <p className="text-2xl font-extrabold tracking-tight">
            ₹{totalExpenses.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-zinc-500 mt-1">{expenses.length} entries</p>
        </div>
        {summary?.byCategory.slice(0, 3).map((cat) => (
          <div key={cat.category} className="bg-white rounded-2xl border border-zinc-100 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-2">
              <Tag className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-xs font-semibold text-zinc-500">{cat.category}</span>
            </div>
            <p className="text-lg font-bold text-[#0B0A16]">
              ₹{cat.total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-zinc-400 mt-0.5">{cat.count} {cat.count === 1 ? "entry" : "entries"}</p>
          </div>
        ))}
      </div>

      {/* Filter + Table */}
      <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-zinc-50 gap-3 flex-wrap">
          <h3 className="font-bold text-[#0B0A16] text-sm">Expense Ledger</h3>
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-zinc-400" />
            <Select value={filterCategory} onValueChange={(v) => setFilterCategory(v ?? "")}>
              <SelectTrigger className="w-40 h-8 text-xs border-zinc-200 rounded-lg">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent className="bg-white rounded-xl shadow-lg text-xs">
                <SelectItem value="">All Categories</SelectItem>
                {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16 gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-[#7C3AED]" />
            <span className="text-zinc-500 text-sm">Loading expenses...</span>
          </div>
        ) : expenses.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <TrendingDown className="h-12 w-12 text-zinc-200" />
            <p className="font-bold text-zinc-400">No expenses recorded yet</p>
            <p className="text-xs text-zinc-400">Click &ldquo;Add Expense&rdquo; to start tracking your costs.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                  <th className="p-3">Code</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Mode</th>
                  <th className="p-3 text-right">Amount</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {expenses.map((exp) => (
                  <tr key={exp.id} className="border-b border-zinc-50 hover:bg-zinc-50/60 transition-colors">
                    <td className="p-3 font-mono font-bold text-zinc-400 text-[10px]">{exp.expenseCode}</td>
                    <td className="p-3 text-zinc-600">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-zinc-300" />
                        {format(new Date(exp.expenseDate), "dd MMM yyyy")}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge className={`border text-[10px] font-bold px-2 py-0.5 ${getCategoryColor(exp.category)}`}>
                        {exp.category}
                      </Badge>
                    </td>
                    <td className="p-3 text-zinc-600 max-w-[200px] truncate">{exp.description || "—"}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-1 text-zinc-500">
                        <CreditCard className="h-3 w-3 text-zinc-300" />
                        {exp.paymentMode}
                      </div>
                    </td>
                    <td className="p-3 text-right font-bold font-mono text-[#0B0A16]">
                      ₹{exp.amount.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-center">
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => {
                          if (confirm("Delete this expense?")) deleteMutation.mutate(exp.id);
                        }}
                        disabled={deleteMutation.isPending}
                        className="h-7 w-7 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Expense Dialog */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-lg bg-white border border-zinc-100 rounded-2xl shadow-xl p-6">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-8 w-8 rounded-lg bg-red-50 flex items-center justify-center">
                <Receipt className="h-4 w-4 text-red-500" />
              </div>
              <DialogTitle className="text-lg font-bold text-[#0B0A16]">Record Expense</DialogTitle>
            </div>
            <DialogDescription className="text-zinc-500 text-xs">
              Add a business expense to track your operating costs and P&L.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16]">Amount (₹) *</Label>
                <Input
                  type="number" step="0.01" min="0" placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => setForm(f => ({ ...f, amount: e.target.value }))}
                  className="h-10 border-zinc-200 rounded-xl focus:ring-[#7C3AED]"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16]">Date *</Label>
                <Input
                  type="date"
                  value={form.expenseDate}
                  onChange={(e) => setForm(f => ({ ...f, expenseDate: e.target.value }))}
                  className="h-10 border-zinc-200 rounded-xl focus:ring-[#7C3AED]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16]">Category *</Label>
                <Select value={form.category} onValueChange={(v) => setForm(f => ({ ...f, category: v ?? "" }))}>
                  <SelectTrigger className="h-10 border-zinc-200 rounded-xl text-sm">
                    <SelectValue placeholder="Select category..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white rounded-xl shadow-lg">
                    {CATEGORIES.map((c) => <SelectItem key={c} value={c} className="text-xs">{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-[#0B0A16]">Payment Mode</Label>
                <Select value={form.paymentMode} onValueChange={(v) => setForm(f => ({ ...f, paymentMode: v ?? "CASH" }))}>
                  <SelectTrigger className="h-10 border-zinc-200 rounded-xl text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white rounded-xl shadow-lg">
                    {PAYMENT_MODES.map((m) => <SelectItem key={m} value={m} className="text-xs">{m}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#0B0A16]">Description</Label>
              <Input
                placeholder="e.g. Monthly office rent payment"
                value={form.description}
                onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
                className="h-10 border-zinc-200 rounded-xl focus:ring-[#7C3AED]"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-[#0B0A16]">Reference / Receipt No.</Label>
              <Input
                placeholder="e.g. REC-2026-001"
                value={form.reference}
                onChange={(e) => setForm(f => ({ ...f, reference: e.target.value }))}
                className="h-10 border-zinc-200 rounded-xl focus:ring-[#7C3AED]"
              />
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button" variant="ghost"
                onClick={() => setIsOpen(false)}
                className="rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 h-10 px-4"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold h-10 px-5"
              >
                {createMutation.isPending ? (
                  <><Loader2 className="h-3.5 w-3.5 animate-spin mr-2" />Recording...</>
                ) : "Record Expense"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
