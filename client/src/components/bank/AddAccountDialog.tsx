"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBankAccounts } from "@/hooks/useBankAccounts";
import type { AccountType, CreateAccountPayload } from "@/types/bank.types";
import { Landmark, Wallet, Smartphone, CreditCard } from "lucide-react";
import { toast } from "sonner";

const TYPES: { value: AccountType; label: string; icon: React.ElementType; desc: string }[] = [
  { value: "BANK",   label: "Bank Account", icon: Landmark,   desc: "HDFC, SBI, ICICI, etc." },
  { value: "CASH",   label: "Cash in Hand", icon: Wallet,     desc: "Physical cash on hand" },
  { value: "UPI",    label: "UPI Wallet",   icon: Smartphone, desc: "GPay, PhonePe, Paytm" },
  { value: "WALLET", label: "E-Wallet",     icon: CreditCard, desc: "Prepaid card / wallet" },
];

interface Props { open: boolean; onClose: () => void; }

export default function AddAccountDialog({ open, onClose }: Props) {
  const { createAccount } = useBankAccounts();
  const [form, setForm] = useState<CreateAccountPayload>({
    accountName: "",
    accountType: "BANK",
    openingBalance: 0,
    isDefault: false,
  });

  const set = (k: keyof CreateAccountPayload, v: any) =>
    setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.accountName.trim()) return;
    try {
      await createAccount.mutateAsync(form);
      toast.success("Account created successfully");
      onClose();
      setForm({ accountName: "", accountType: "BANK", openingBalance: 0, isDefault: false });
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? "Failed to create account");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-[#0B0A16] font-extrabold text-xl">Add Account</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2">
          {/* Type selector */}
          <div>
            <Label className="text-xs font-bold text-zinc-600 mb-2 block">Account Type</Label>
            <div className="grid grid-cols-2 gap-2">
              {TYPES.map(({ value, label, icon: Icon, desc }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => set("accountType", value)}
                  className={`flex items-center gap-2 p-3 rounded-xl border-2 text-left transition-all
                    ${form.accountType === value
                      ? "border-[#7C3AED] bg-[#7C3AED]/5"
                      : "border-zinc-100 hover:border-zinc-200"}`}
                >
                  <Icon className={`h-4 w-4 ${form.accountType === value ? "text-[#7C3AED]" : "text-zinc-400"}`} />
                  <div>
                    <p className={`text-xs font-bold ${form.accountType === value ? "text-[#7C3AED]" : "text-[#0B0A16]"}`}>{label}</p>
                    <p className="text-[9px] text-zinc-400">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Account name */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Account Name *</Label>
            <Input
              placeholder="e.g. HDFC Current Account"
              value={form.accountName}
              onChange={(e) => set("accountName", e.target.value)}
              required
              className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
            />
          </div>

          {/* Conditional fields */}
          {form.accountType === "BANK" && (
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">Bank Name</Label>
                <Input placeholder="HDFC, SBI..." value={form.bankName ?? ""} onChange={(e) => set("bankName", e.target.value)} className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">Account Number</Label>
                <Input placeholder="XXXXXXXXXXXXXXXX" value={form.accountNumber ?? ""} onChange={(e) => set("accountNumber", e.target.value)} className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label className="text-xs font-bold text-zinc-600">IFSC Code</Label>
                <Input placeholder="HDFC0001234" value={form.ifscCode ?? ""} onChange={(e) => set("ifscCode", e.target.value.toUpperCase())} className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED] font-mono" />
              </div>
            </div>
          )}

          {form.accountType === "UPI" && (
            <div className="space-y-1.5">
              <Label className="text-xs font-bold text-zinc-600">UPI ID</Label>
              <Input placeholder="name@upi" value={form.upiId ?? ""} onChange={(e) => set("upiId", e.target.value)} className="focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]" />
            </div>
          )}

          {/* Opening balance */}
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-zinc-600">Opening Balance (₹)</Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
              <Input
                type="number"
                min={0}
                step="any"
                value={form.openingBalance ?? 0}
                onChange={(e) => set("openingBalance", parseFloat(e.target.value) || 0)}
                className="pl-7 focus:ring-[#7C3AED]/30 focus:border-[#7C3AED]"
              />
            </div>
          </div>

          {/* Default */}
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => set("isDefault", e.target.checked)}
              className="h-4 w-4 rounded border-zinc-300 accent-[#7C3AED]"
            />
            <span className="text-sm text-zinc-700">Set as default account</span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancel</Button>
            <Button type="submit" className="flex-1 bg-[#7C3AED] hover:bg-[#6D28D9] text-white" disabled={createAccount.isPending}>
              {createAccount.isPending ? "Creating..." : "Create Account"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
