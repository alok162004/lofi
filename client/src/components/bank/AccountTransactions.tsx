"use client";

import { useBankAccounts } from "@/hooks/useBankAccounts";
import { formatCurrency } from "@/lib/utils";
import { ArrowDownLeft, ArrowUpRight, ArrowLeftRight, FileText, Receipt } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { BankTransaction, TxnType } from "@/types/bank.types";

const TXN_CONFIG: Record<TxnType, { icon: React.ElementType; color: string; bg: string; prefix: string }> = {
  CREDIT:   { icon: ArrowDownLeft,  color: "text-emerald-600", bg: "bg-emerald-50",  prefix: "+" },
  DEBIT:    { icon: ArrowUpRight,   color: "text-red-500",     bg: "bg-red-50",      prefix: "-" },
  TRANSFER: { icon: ArrowLeftRight, color: "text-[#7C3AED]",   bg: "bg-[#7C3AED]/10", prefix: "" },
};

function TxnRow({ txn }: { txn: BankTransaction }) {
  const cfg = TXN_CONFIG[txn.type];
  const Icon = cfg.icon;

  return (
    <div className="flex items-center gap-4 px-5 py-3.5 border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors last:border-0">
      <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ${cfg.bg}`}>
        <Icon className={`h-4 w-4 ${cfg.color}`} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#0B0A16] truncate">
          {txn.description || txn.type}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-[10px] text-zinc-400">
            {new Date(txn.txnDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "2-digit" })}
          </span>
          {txn.reference && (
            <span className="text-[9px] font-mono text-zinc-400 truncate">• {txn.reference}</span>
          )}
          {txn.invoice && (
            <Badge className="text-[9px] bg-[#7C3AED]/10 text-[#7C3AED] border-0 shadow-none px-1.5 py-0 flex items-center gap-0.5">
              <FileText className="h-2.5 w-2.5" />
              {txn.invoice.invoiceNumber}
            </Badge>
          )}
          {txn.expense && (
            <Badge className="text-[9px] bg-amber-50 text-amber-700 border-0 shadow-none px-1.5 py-0 flex items-center gap-0.5">
              <Receipt className="h-2.5 w-2.5" />
              {txn.expense.category}
            </Badge>
          )}
        </div>
      </div>

      <span className={`text-sm font-extrabold flex-shrink-0 ${txn.type === "CREDIT" ? "text-emerald-600" : txn.type === "DEBIT" ? "text-red-500" : "text-[#7C3AED]"}`}>
        {cfg.prefix}{formatCurrency(txn.amount)}
      </span>
    </div>
  );
}

export default function AccountTransactions({ accountId }: { accountId: string }) {
  const { getTransactions } = useBankAccounts();
  const { data, isLoading } = getTransactions(accountId);
  const transactions: BankTransaction[] = data?.transactions ?? [];

  if (isLoading) {
    return (
      <div className="p-5 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 animate-pulse">
            <div className="h-8 w-8 rounded-lg bg-zinc-100" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-40 bg-zinc-100 rounded" />
              <div className="h-2 w-24 bg-zinc-100 rounded" />
            </div>
            <div className="h-4 w-20 bg-zinc-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <ArrowLeftRight className="h-10 w-10 text-zinc-200 mb-3" />
        <p className="font-bold text-zinc-400 text-sm">No transactions yet</p>
        <p className="text-xs text-zinc-300 mt-1">Click Credit or Debit to record your first entry</p>
      </div>
    );
  }

  return (
    <div className="divide-y divide-zinc-50 max-h-[480px] overflow-y-auto">
      {transactions.map((txn) => <TxnRow key={txn.id} txn={txn} />)}
    </div>
  );
}
