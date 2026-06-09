"use client";

import React, { useState } from "react";
import { useProducts } from "@/hooks/useProducts";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AlertCircle, TrendingDown, Info } from "lucide-react";

interface DeductionModalProps {
  isOpen: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
  productItems: {
    id: string;
    item: {
      id: string;
      name: string;
      salePrice: number;
      itemCode: string;
    };
  }[];
}

export default function DeductionModal({
  isOpen,
  onClose,
  productId,
  productName,
  productItems = [],
}: DeductionModalProps) {
  const { applyDeduction, isApplyingDeduction } = useProducts();
  const [amount, setAmount] = useState<string>("");
  const [reason, setReason] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  const parsedAmount = parseFloat(amount) || 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedAmount <= 0) {
      setError("Please enter a deduction amount greater than zero.");
      return;
    }

    // Check if deduction exceeds any item's sale price and warn/prevent if backend would reject it
    const exceedsAny = productItems.some(pi => parsedAmount >= pi.item.salePrice);
    if (exceedsAny) {
      setError("Deduction amount cannot be equal to or greater than the sale price of any linked item.");
      return;
    }

    setError(null);
    try {
      await applyDeduction({
        productId,
        amount: parsedAmount,
        reason: reason.trim() || undefined,
      });
      setAmount("");
      setReason("");
      onClose();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl bg-white border border-zinc-200 rounded-2xl shadow-xl p-6">
        <DialogHeader>
          <div className="flex items-center gap-2 text-[#0B0A16]">
            <div className="h-8 w-8 rounded-xl bg-zinc-100 flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-zinc-900" />
            </div>
            <DialogTitle className="text-xl font-bold">Apply Product Deduction</DialogTitle>
          </div>
          <DialogDescription className="text-zinc-500 mt-1">
            Apply a flat price deduction to all inventory items linked to <span className="font-semibold text-[#0B0A16]">{productName}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 mt-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deduction-amount" className="text-sm font-semibold text-[#0B0A16]">
                Deduction Amount (₹)
              </Label>
              <Input
                id="deduction-amount"
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 500"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setError(null);
                }}
                className="h-10 border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="deduction-reason" className="text-sm font-semibold text-[#0B0A16]">
                Reason for Deduction
              </Label>
              <Input
                id="deduction-reason"
                placeholder="e.g. Seasonal Clearance"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="h-10 border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-50 rounded-xl flex items-start gap-2 text-xs text-red-600 font-medium">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Rule 5 Live Preview Area */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#0B0A16]">Live Deduction Preview</span>
              <span className="text-xs text-zinc-850 bg-zinc-100 px-2 py-0.5 rounded-full font-semibold flex items-center gap-1">
                <Info className="h-3 w-3" /> Rule 5 Active
              </span>
            </div>

            <div className="border border-zinc-200 rounded-2xl overflow-hidden bg-zinc-50/50">
              <Table>
                <TableHeader className="bg-zinc-50">
                  <TableRow>
                    <TableHead className="text-[#0B0A16] font-semibold text-xs h-9">Item Code</TableHead>
                    <TableHead className="text-[#0B0A16] font-semibold text-xs h-9">Item Name</TableHead>
                    <TableHead className="text-[#0B0A16] font-semibold text-xs h-9 text-right">Base Price</TableHead>
                    <TableHead className="text-[#0B0A16] font-semibold text-xs h-9 text-right">Deduction</TableHead>
                    <TableHead className="text-[#0B0A16] font-semibold text-xs h-9 text-right">Effective Price</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {productItems.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center text-zinc-400 text-xs py-4">
                        No linked items in this product catalog yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    productItems.map((pi) => {
                      const base = pi.item.salePrice;
                      const deduct = parsedAmount;
                      const effective = Math.max(0, base - deduct);
                      const isWarning = deduct >= base;

                      return (
                        <TableRow key={pi.id} className="hover:bg-transparent">
                          <TableCell className="font-mono text-xs text-zinc-500 py-2">{pi.item.itemCode}</TableCell>
                          <TableCell className="text-xs font-medium text-zinc-700 py-2">{pi.item.name}</TableCell>
                          <TableCell className="text-xs text-right py-2 font-mono">₹{base.toFixed(2)}</TableCell>
                          <TableCell className="text-xs text-right text-red-500 py-2 font-semibold font-mono">
                            -₹{deduct.toFixed(2)}
                          </TableCell>
                          <TableCell className={`text-xs text-right py-2 font-bold font-mono ${isWarning ? "text-red-600 font-black" : "text-zinc-900"}`}>
                            ₹{effective.toFixed(2)}
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
            
            <div className="p-3 bg-zinc-50 rounded-xl text-[11px] leading-relaxed text-zinc-500 border border-zinc-200 flex items-start gap-2">
              <Info className="h-4 w-4 text-zinc-400 shrink-0 mt-0.5" />
              <span>
                <strong>Under Rule 5 (Per-item Full Price Deduction):</strong> Every linked item absorbs the full ₹{parsedAmount.toFixed(2)} deduction individually. The discount is not divided or split among the items.
              </span>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 h-10 px-4"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isApplyingDeduction || productItems.length === 0}
              className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-semibold shadow-sm h-10 px-4 transition-colors"
            >
              {isApplyingDeduction ? "Applying Deduction..." : "Confirm Deduction"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
