"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useItem } from "@/hooks/useItems";
import { 
  ArrowLeft, 
  Boxes, 
  ChevronRight, 
  History, 
  Info, 
  Loader2, 
  Package, 
  Percent, 
  Plus, 
  Share2, 
  TrendingDown, 
  Scale
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import Link from "next/link";

export default function ItemDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();

  const [stockDelta, setStockDelta] = useState("");
  const [stockReason, setStockReason] = useState("");

  const { item, isLoading, adjustments, isLoadingAdjustments, adjustStock, isAdjusting } = useItem(id);

  const handleStockAdjust = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockDelta || isNaN(Number(stockDelta))) return;
    try {
      await adjustStock({
        delta: Number(stockDelta),
        reason: stockReason || "Manual inventory correction",
      });
      setStockDelta("");
      setStockReason("");
    } catch (err) {
      console.error(err);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center flex-col gap-2">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-900" />
        <span className="text-sm font-semibold text-[#0B0A16]">Loading item profile...</span>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] text-center">
        <Info className="h-16 w-16 text-zinc-300 mb-2" />
        <span className="text-lg font-bold text-[#0B0A16]">Item Profile Not Found</span>
        <Button variant="outline" onClick={() => router.push("/items")} className="mt-4 gap-2 rounded-xl border-zinc-200">
          <ArrowLeft className="h-4 w-4" />
          Back to Inventory
        </Button>
      </div>
    );
  }

  const isLowStock = item.currentStock <= item.lowStockAlert;

  return (
    <div className="flex flex-col gap-8">
      {/* Header section */}
      <div className="flex items-center gap-4">
        <Button 
          variant="outline" 
          size="icon" 
          className="border-zinc-200 hover:bg-zinc-50 rounded-xl h-9 w-9"
          onClick={() => router.push("/items")}
        >
          <ArrowLeft className="h-4 w-4 text-zinc-500" />
        </Button>
        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">
              {item.name}
            </h1>
            <Badge className="font-mono font-bold bg-zinc-100 text-zinc-700 shadow-none text-xs rounded-full">
              {item.itemCode}
            </Badge>
            {item.productItems && item.productItems.length >= 2 && (
              <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-xs rounded-full gap-1">
                <Share2 className="h-3.5 w-3.5" />
                Shared Item
              </Badge>
            )}
          </div>
          {item.description && (
            <span className="text-zinc-500 text-sm mt-0.5">{item.description}</span>
          )}
        </div>
      </div>

      {/* Primary specs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border border-zinc-200 rounded-2xl shadow-sm lg:col-span-2 bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-[#0B0A16]">Material Specifications</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-3 gap-6 pt-2">
            <div className="flex flex-col">
              <span className="text-xs text-zinc-400 font-medium">Sale Price</span>
              <span className="text-xl font-bold text-[#0B0A16] mt-1">
                {formatCurrency(item.salePrice)}
              </span>
            </div>

            {item.purchasePrice !== undefined && item.purchasePrice !== null && (
              <div className="flex flex-col">
                <span className="text-xs text-zinc-400 font-medium">Purchase Price</span>
                <span className="text-xl font-bold text-zinc-700 mt-1">
                  {formatCurrency(item.purchasePrice)}
                </span>
              </div>
            )}

            {item.wholesalePrice !== undefined && item.wholesalePrice !== null && (
              <div className="flex flex-col">
                <span className="text-xs text-zinc-400 font-medium">Wholesale Price</span>
                <span className="text-xl font-bold text-zinc-700 mt-1">
                  {formatCurrency(item.wholesalePrice)}
                </span>
              </div>
            )}

            <div className="flex flex-col">
              <span className="text-xs text-zinc-400 font-medium">Measurement Unit</span>
              <span className="text-xl font-bold text-[#0B0A16] mt-1 capitalize">
                {item.unit}
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-xs text-zinc-400 font-medium">Average Weight</span>
              <span className="text-xl font-bold text-[#0B0A16] mt-1 flex items-center gap-1">
                <Scale className="h-4 w-4 text-zinc-400" />
                {item.weight ? `${item.weight} g` : "Not specified"}
              </span>
            </div>

            <div className="flex flex-col border-t border-zinc-100 pt-4">
              <span className="text-xs text-zinc-400 font-medium">Current Stock level</span>
              <span className="text-xl font-bold text-[#0B0A16] mt-1 flex items-center gap-2">
                {item.currentStock} {item.unit}
                {isLowStock ? (
                  <Badge className="bg-red-50 text-red-700 border border-red-200 shadow-none text-[10px] rounded-full">
                    Low Stock
                  </Badge>
                ) : (
                  <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-none text-[10px] rounded-full">
                    Optimal
                  </Badge>
                )}
              </span>
            </div>

            <div className="flex flex-col border-t border-zinc-100 pt-4">
              <span className="text-xs text-zinc-400 font-medium">GST Rate Applied</span>
              <span className="text-xl font-bold text-[#0B0A16] mt-1 flex items-center gap-1">
                <Percent className="h-4 w-4 text-zinc-400" />
                {item.gstRate}%
              </span>
            </div>

            <div className="flex flex-col border-t border-zinc-100 pt-4">
              <span className="text-xs text-zinc-400 font-medium">HSN Classification</span>
              <span className="text-xl font-bold text-[#0B0A16] mt-1 font-mono">
                {item.hsnCode || "—"}
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Stock management */}
        <Card className="border border-zinc-200 rounded-2xl shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-[#0B0A16]">Stock Manager</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <form onSubmit={handleStockAdjust} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="stockDelta">Stock Delta (positive/negative)</Label>
                <Input
                  id="stockDelta"
                  type="number"
                  placeholder="e.g. +10, -5"
                  className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                  value={stockDelta}
                  onChange={(e) => setStockDelta(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="stockReason">Adjustment Reason</Label>
                <Input
                  id="stockReason"
                  type="text"
                  placeholder="Manual count adjustment, damage"
                  className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                  value={stockReason}
                  onChange={(e) => setStockReason(e.target.value)}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl flex items-center gap-1.5 h-10 justify-center font-bold"
                disabled={isAdjusting}
              >
                {isAdjusting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Plus className="h-4 w-4" />
                )}
                Apply Stock Delta
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Relations & ledgers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Linked products (Rule 3) */}
        <Card className="border border-zinc-200 rounded-2xl shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-[#0B0A16]">Linked Products Catalog</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            <div className="space-y-3">
              {!item.productItems || item.productItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
                  <Package className="h-8 w-8 text-zinc-300 mb-2" />
                  <span className="text-xs font-bold text-[#0B0A16]">No Product Links</span>
                  <span className="text-[10px] text-zinc-400 max-w-[150px] mt-0.5">This item is not linked in any products catalog</span>
                </div>
              ) : (
                item.productItems.map((pi: any) => (
                  <Link 
                    key={pi.productId} 
                    href={`/products/${pi.productId}`}
                    className="flex items-center justify-between p-3 border border-zinc-200 rounded-xl hover:border-zinc-400 hover:shadow-sm transition-all group"
                  >
                    <div className="flex items-center gap-2">
                      <div className="h-7 w-7 rounded bg-zinc-50 flex items-center justify-center text-zinc-400 group-hover:bg-zinc-100 group-hover:text-zinc-900">
                        <Package className="h-4 w-4" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-[#0B0A16]">{pi.product.name}</span>
                        <span className="text-[10px] text-zinc-400 font-mono">{pi.product.productCode}</span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-zinc-400 group-hover:text-zinc-900 transition-colors" />
                  </Link>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Adjustments & Price Deductions ledger (Rule 5) */}
        <Card className="border border-zinc-200 rounded-2xl shadow-sm lg:col-span-2 bg-white">
          <CardHeader>
            <CardTitle className="text-lg font-bold text-[#0B0A16]">Price Adjustment History</CardTitle>
          </CardHeader>
          <CardContent className="pt-2">
            {isLoadingAdjustments ? (
              <div className="flex items-center justify-center py-10">
                <Loader2 className="h-6 w-6 animate-spin text-zinc-900" />
              </div>
            ) : adjustments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center bg-zinc-50 rounded-xl border border-dashed border-zinc-200">
                <History className="h-8 w-8 text-zinc-300 mb-2" />
                <span className="text-xs font-bold text-[#0B0A16]">Standard Base Pricing Active</span>
                <span className="text-[10px] text-zinc-400 max-w-xs mt-0.5">
                  No flat rate deductions or pricing adjustments have been applied to this item yet.
                </span>
              </div>
            ) : (
              <div className="overflow-x-auto border border-zinc-200 rounded-xl">
                <table className="w-full text-left text-sm text-zinc-500">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-200 text-xs text-zinc-500 font-semibold">
                      <th className="py-2.5 px-3">Date Applied</th>
                      <th className="py-2.5 px-3">Deduction (₹)</th>
                      <th className="py-2.5 px-3">Trigger Reason</th>
                      <th className="py-2.5 px-3">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adjustments.map((adj: any) => (
                      <tr key={adj.id} className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                        <td className="py-3 px-3 text-xs">
                          {formatDate(adj.appliedAt)}
                        </td>
                        <td className="py-3 px-3 text-xs font-bold text-red-600 font-mono">
                          -{formatCurrency(adj.amount)}
                        </td>
                        <td className="py-3 px-3 text-xs font-medium text-[#0B0A16]">
                          {adj.reason || "Manual deduction adjustment"}
                        </td>
                        <td className="py-3 px-3">
                          <Badge className="bg-red-50 text-red-700 border border-red-200 shadow-none text-[10px] font-bold rounded-full">
                            {adj.type}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
