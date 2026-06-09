"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Landmark, Wallet, Smartphone, PiggyBank,
  Plus, ArrowUpRight, ArrowDownLeft, ArrowLeftRight,
  TrendingUp, ChevronRight, CreditCard, CheckCircle2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import { useBankAccounts } from "@/hooks/useBankAccounts";
import type { BankAccount, AccountType } from "@/types/bank.types";
import AddAccountDialog from "@/components/bank/AddAccountDialog";
import AddTransactionDialog from "@/components/bank/AddTransactionDialog";
import TransferDialog from "@/components/bank/TransferDialog";
import AccountTransactions from "@/components/bank/AccountTransactions";

// ─── Account type config ──────────────────────────────────────
const ACCOUNT_CONFIG: Record<AccountType, { icon: React.ElementType; color: string; bg: string; label: string }> = {
  BANK:   { icon: Landmark,     color: "text-zinc-700",   bg: "bg-zinc-100",    label: "Bank Account" },
  CASH:   { icon: Wallet,       color: "text-emerald-600", bg: "bg-emerald-50",       label: "Cash" },
  UPI:    { icon: Smartphone,   color: "text-sky-600",     bg: "bg-sky-50",           label: "UPI" },
  WALLET: { icon: CreditCard,   color: "text-amber-600",   bg: "bg-amber-50",         label: "Wallet" },
};

function AccountCard({
  account,
  selected,
  onClick,
  index,
}: {
  account: BankAccount;
  selected: boolean;
  onClick: () => void;
  index: number;
}) {
  const cfg = ACCOUNT_CONFIG[account.accountType];
  const Icon = cfg.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      onClick={onClick}
      className={`relative bg-white border rounded-xl p-5 cursor-pointer transition-all duration-200 overflow-hidden
        ${selected
          ? "border-zinc-800 ring-2 ring-zinc-800/10 shadow-md"
          : "border-zinc-100 shadow-sm hover:shadow-md hover:border-zinc-400"}`}
    >
      {/* Default badge */}
      {account.isDefault && (
        <span className="absolute top-2.5 right-2.5">
          <Badge className="text-[9px] bg-zinc-100 text-zinc-800 border-0 shadow-none px-1.5 py-0 flex items-center gap-1 font-semibold">
            <CheckCircle2 className="h-2.5 w-2.5" />
            Default
          </Badge>
        </span>
      )}

      <div className="flex items-center gap-3 mb-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${cfg.bg}`}>
          <Icon className={`h-5 w-5 ${cfg.color}`} />
        </div>
        <div className="min-w-0">
          <p className="font-bold text-[#0B0A16] text-sm truncate">{account.accountName}</p>
          <p className="text-[10px] text-zinc-400 font-medium">{cfg.label}</p>
        </div>
      </div>

      <div>
        <p className="text-[10px] text-zinc-400 uppercase tracking-wider font-semibold mb-1">
          Current Balance
        </p>
        <p className={`text-xl font-extrabold ${account.currentBalance >= 0 ? "text-[#0B0A16]" : "text-red-600"}`}>
          {formatCurrency(account.currentBalance)}
        </p>
      </div>

      {account.bankName && (
        <p className="text-[10px] text-zinc-400 mt-2">{account.bankName}</p>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-zinc-50">
        <span className="text-[10px] text-zinc-400">
          {account._count?.transactions ?? 0} transactions
        </span>
        <ChevronRight className={`h-3.5 w-3.5 transition-colors ${selected ? "text-zinc-800" : "text-zinc-300"}`} />
      </div>
    </motion.div>
  );
}

export default function CashBankPage() {
  const { getAccounts, getSummary } = useBankAccounts();
  const { data: accounts = [], isLoading } = getAccounts();
  const { data: summary } = getSummary();

  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);
  const [showAddAccount, setShowAddAccount] = useState(false);
  const [showAddTxn, setShowAddTxn] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [txnType, setTxnType] = useState<"CREDIT" | "DEBIT">("CREDIT");

  const handleAddTxn = (type: "CREDIT" | "DEBIT") => {
    setTxnType(type);
    setShowAddTxn(true);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ─── Header ─── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-[#0B0A16]">
            Cash & Bank
          </h1>
          <p className="text-zinc-500 mt-1 text-sm">
            Manage all your bank accounts, cash in hand, and UPI wallets.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setShowTransfer(true)}
            className="border-zinc-200 text-zinc-700 hover:bg-zinc-50 flex items-center gap-2"
          >
            <ArrowLeftRight className="h-4 w-4" />
            Transfer
          </Button>
          <Button
            onClick={() => setShowAddAccount(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white flex items-center gap-2 font-semibold"
          >
            <Plus className="h-4 w-4" />
            Add Account
          </Button>
        </div>
      </div>

      {/* ─── Summary Row ─── */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: "Total Balance", value: summary.totalBalance, icon: TrendingUp, color: "text-zinc-700", bg: "bg-zinc-100" },
            { label: "Bank Balance", value: summary.bankBalance, icon: Landmark, color: "text-sky-600", bg: "bg-sky-50" },
            { label: "Cash in Hand", value: summary.cashBalance, icon: Wallet, color: "text-emerald-600", bg: "bg-emerald-50" },
          ].map((s) => (
            <div key={s.label} className="bg-white border border-zinc-100 rounded-xl p-5 shadow-sm flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${s.bg}`}>
                <s.icon className={`h-6 w-6 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs text-zinc-500 font-medium">{s.label}</p>
                <p className="text-xl font-extrabold text-[#0B0A16]">{formatCurrency(s.value)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ─── Main Content ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Account list */}
        <div className="flex flex-col gap-4">
          <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">
            Accounts ({accounts.length})
          </p>

          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="bg-white border border-zinc-100 rounded-xl p-5 animate-pulse space-y-3">
                <div className="flex gap-3 items-center">
                  <div className="h-10 w-10 rounded-xl bg-zinc-100" />
                  <div className="space-y-2 flex-1">
                    <div className="h-3 w-32 bg-zinc-100 rounded" />
                    <div className="h-2 w-20 bg-zinc-100 rounded" />
                  </div>
                </div>
                <div className="h-6 w-28 bg-zinc-100 rounded" />
              </div>
            ))
          ) : accounts.length === 0 ? (
            <div className="bg-white border border-dashed border-zinc-200 rounded-xl p-10 text-center">
              <Landmark className="h-10 w-10 text-zinc-300 mx-auto mb-3" />
              <p className="font-bold text-zinc-600 text-sm">No accounts yet</p>
              <p className="text-xs text-zinc-400 mt-1">Add your first bank account or cash account</p>
              <Button
                onClick={() => setShowAddAccount(true)}
                className="mt-4 bg-zinc-900 hover:bg-zinc-800 text-white font-semibold"
                size="sm"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5" />
                Add Account
              </Button>
            </div>
          ) : (
            accounts.map((acc, i) => (
              <AccountCard
                key={acc.id}
                account={acc}
                index={i}
                selected={selectedAccount?.id === acc.id}
                onClick={() => setSelectedAccount(acc)}
              />
            ))
          )}
        </div>

        {/* Transaction panel */}
        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedAccount ? (
              <motion.div
                key={selectedAccount.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div className="bg-white border border-zinc-100 rounded-xl shadow-sm overflow-hidden">
                  {/* Panel header */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100">
                    <div>
                      <h2 className="font-bold text-[#0B0A16]">{selectedAccount.accountName}</h2>
                      <p className="text-xs text-zinc-400">
                        Balance: <span className="font-bold text-[#0B0A16]">{formatCurrency(selectedAccount.currentBalance)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleAddTxn("DEBIT")}
                        className="border-red-200 text-red-600 hover:bg-red-50 flex items-center gap-1.5"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                        Debit
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleAddTxn("CREDIT")}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1.5"
                      >
                        <ArrowDownLeft className="h-3.5 w-3.5" />
                        Credit
                      </Button>
                    </div>
                  </div>

                  {/* Transactions list */}
                  <AccountTransactions accountId={selectedAccount.id} />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white border border-dashed border-zinc-200 rounded-xl p-16 text-center"
              >
                <ArrowLeftRight className="h-12 w-12 text-zinc-200 mx-auto mb-3" />
                <p className="font-bold text-zinc-400">Select an account</p>
                <p className="text-xs text-zinc-300 mt-1">Click any account card to view transactions</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Dialogs */}
      <AddAccountDialog open={showAddAccount} onClose={() => setShowAddAccount(false)} />
      <AddTransactionDialog
        open={showAddTxn}
        onClose={() => setShowAddTxn(false)}
        accounts={accounts}
        defaultAccountId={selectedAccount?.id}
        defaultType={txnType}
      />
      <TransferDialog
        open={showTransfer}
        onClose={() => setShowTransfer(false)}
        accounts={accounts}
      />
    </div>
  );
}
