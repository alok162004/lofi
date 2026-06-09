"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBankAccounts } from "@/hooks/useBankAccounts";
import type { BankAccount, TxnType, CreateTransactionPayload } from "@/types/bank.types";
import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  accounts: BankAccount[];
  defaultAccountId?: string;
  defaultType?: TxnType;
}

export default function AddTransactionDialog({
  open, onClose, accounts, defaultAccountId, defaultType = "CREDIT"
}: Props) {
  const { createTransaction } = useBankAccounts();
  const [form, setForm] = useState<CreateTransactionPayload>({
    accountId: defaultAccountId ?? accounts[0]?.id ?? "",
    type: defaultType,
    amount: 0,
    description: "",
    reference: "",
  });

  const set = (k: keyof CreateTransactionPayload, v: any) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.accountId || form.amount <= 0) return;
    try {
      await createTransaction.mutateAsync(form);
      toast.success(`${form.type === "CREDIT" ? "Credit" : "Debit"} recorded`);
      onClose();
      setForm({ accountId: defaultAccountId ?? "", type: defaultType, amount: 0, description: "", reference: "" });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to record transaction");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-[#0B0A16] font-extrabold text-xl flex items-center gap-2">
            {form.type === "CREDIT"
              ? <><ArrowDownLeft className="h-5 w-5 text-emerald-600" />Record Credit</>
              : <><ArrowUpRight className="h-5 w-5 text-red-500" />Record Debit</>}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* Type toggle */}
          <div className="flex rounded-xl overflow-hidden border border-zinc-200">
            {(["CREDIT", "DEBIT"] as TxnType[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => set("type", t)}
                className={`flex-1 py-2 text-sm font-bold transition-all ${
                  form.type === t
                    ? t === "CREDIT"
                      ? "bg-emerald-600 text-white"
                      : "bg-red-500 text-white"
                    : "bg-white text-zinc-500 hover:bg-zinc-50"
                }`}
              >
                {t === "CREDIT" ? "＋ Money In" : "－ Money Out"}
              </button>
            ))}
          </div>

          {/* Account */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Account</Label>
            <select
              value={form.accountId}
              onChange={(e) => set("accountId", e.target.value)}
              className="w-full text-sm border border-zinc-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] bg-white text-[#0B0A16]"
              required
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.accountName}</option>
              ))}
            </select>
          </div>

          {/* Amount */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Amount (₹) *</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
              <Input
                type="number"
                min={0.01}
                step="any"
                value={form.amount || ""}
                onChange={(e) => set("amount", parseFloat(e.target.value) || 0)}
                className="pl-7 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Description</Label>
            <Input
              placeholder="What was this for?"
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
              className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
            />
          </div>

          {/* Reference */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Reference / Cheque No.</Label>
            <Input
              placeholder="UTR / Cheque number"
              value={form.reference ?? ""}
              onChange={(e) => set("reference", e.target.value)}
              className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] font-mono text-sm"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button
              type="submit"
              className={`flex-1 text-white ${form.type === "CREDIT" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-500 hover:bg-red-600"}`}
              disabled={createTransaction.isPending}
            >
              {createTransaction.isPending ? "Saving..." : "Record"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
