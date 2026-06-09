"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBankAccounts } from "@/hooks/useBankAccounts";
import type { BankAccount } from "@/types/bank.types";
import { ArrowLeftRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
  accounts: BankAccount[];
}

export default function TransferDialog({ open, onClose, accounts }: Props) {
  const { transfer } = useBankAccounts();
  const [fromId, setFromId] = useState(accounts[0]?.id ?? "");
  const [toId, setToId] = useState(accounts[1]?.id ?? "");
  const [amount, setAmount] = useState(0);
  const [description, setDescription] = useState("");
  const [reference, setReference] = useState("");

  const fromAcc = accounts.find((a) => a.id === fromId);
  const toAcc = accounts.find((a) => a.id === toId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fromId === toId) {
      toast.error("Cannot transfer to the same account");
      return;
    }
    if (amount <= 0) return;
    try {
      await transfer.mutateAsync({ fromAccountId: fromId, toAccountId: toId, amount, description, reference });
      toast.success(`₹${amount.toLocaleString("en-IN")} transferred successfully`);
      onClose();
      setAmount(0);
      setDescription("");
      setReference("");
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Transfer failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle className="text-[#0B0A16] font-extrabold text-xl flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-[#7C3AED]" />
            Fund Transfer
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-2">
          {/* From */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">From Account</Label>
            <select
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="w-full text-sm border border-zinc-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] bg-white"
              required
            >
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.accountName} — {formatCurrency(a.currentBalance)}
                </option>
              ))}
            </select>
            {fromAcc && (
              <p className="text-[10px] text-zinc-400">
                Available: <span className="font-bold text-[#0B0A16]">{formatCurrency(fromAcc.currentBalance)}</span>
              </p>
            )}
          </div>

          {/* Arrow */}
          <div className="flex justify-center">
            <div className="w-8 h-8 rounded-full bg-[#7C3AED]/10 flex items-center justify-center">
              <ArrowLeftRight className="h-4 w-4 text-[#7C3AED]" />
            </div>
          </div>

          {/* To */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">To Account</Label>
            <select
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="w-full text-sm border border-zinc-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] bg-white"
              required
            >
              {accounts
                .filter((a) => a.id !== fromId)
                .map((a) => (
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
                max={fromAcc?.currentBalance}
                step="any"
                value={amount || ""}
                onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                className="pl-7 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
                required
              />
            </div>
          </div>

          {/* Description & reference */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Note (optional)</Label>
            <Input placeholder="Transfer note..." value={description} onChange={(e) => setDescription(e.target.value)} className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]" />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button
              type="submit"
              className="flex-1 bg-[#7C3AED] hover:bg-[#6D28D9] text-white"
              disabled={transfer.isPending}
            >
              {transfer.isPending ? "Transferring..." : "Transfer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
