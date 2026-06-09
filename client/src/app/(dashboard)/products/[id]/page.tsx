"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useProducts } from "@/hooks/useProducts";
import { useItems } from "@/hooks/useItems";
import ProductTree from "@/components/products/ProductTree";
import DeductionModal from "@/components/items/DeductionModal";
import { 
  ArrowLeft, 
  Plus, 
  Trash2, 
  Percent, 
  Tag, 
  Link as LinkIcon,
  Loader2,
  TrendingDown,
  Info,
  Calendar,
  AlertTriangle
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import { Label } from "@/components/ui/label";
import { format } from "date-fns";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const { 
    getProduct, 
    addItem, 
    isAddingItem, 
    removeItem, 
    isRemovingItem 
  } = useProducts();
  
  const { data: product, isLoading: isProductLoading, error } = getProduct(productId);
  
  const { data: items = [], isLoading: isItemsLoading } = useItems();

  // Deductions Modal state
  const [isDeductOpen, setIsDeductOpen] = useState(false);

  // Link Item Dialog state
  const [isLinkOpen, setIsLinkOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState("");

  if (isProductLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-900" />
        <span className="text-zinc-500 text-xs font-medium">Loading dependency graph...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center max-w-md mx-auto">
        <AlertTriangle className="h-10 w-10 text-amber-500 mb-3 animate-bounce" />
        <h3 className="text-lg font-bold text-[#0B0A16]">Product not found</h3>
        <p className="text-zinc-500 text-xs mt-1">
          The requested product could not be retrieved. It may have been deleted or the session expired.
        </p>
        <Link href="/products" className="mt-4">
          <Button className="bg-zinc-900 text-white hover:bg-zinc-800 text-xs font-semibold rounded-xl h-10 px-5">
            Return to catalog
          </Button>
        </Link>
      </div>
    );
  }

  const productItems = product.productItems || [];
  
  // Filter out items that are already linked to this product
  const unlinkedItems = items.filter(
    (item) => !productItems.some((pi) => pi.itemId === item.id)
  );

  const handleLinkItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId) return;

    try {
      await addItem({ productId, itemId: selectedItemId });
      setSelectedItemId("");
      setIsLinkOpen(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUnlinkItem = async (itemId: string) => {
    if (confirm("Are you sure you want to remove this item component from the product mapping?")) {
      try {
        await removeItem({ productId, itemId });
      } catch (err) {
        console.error(err);
      }
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Back button and title */}
      <div className="flex items-center gap-3">
        <Link href="/products">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl border border-zinc-100 hover:bg-white text-zinc-600 shadow-sm shrink-0">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div>
          <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest font-mono">
            Catalog details & graph
          </span>
          <h2 className="text-xl font-bold text-[#0B0A16]">
            Manage Product Dependency
          </h2>
        </div>
      </div>

      {/* Main content grid split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Product Info Card & Link Controllers */}
        <div className="space-y-6 lg:col-span-1">
          {/* Metadata Card */}
          <div className="bg-white rounded-2xl border border-zinc-200 p-6 shadow-sm flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-0 top-0 h-24 w-24 bg-zinc-100 rounded-full blur-2xl" />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono tracking-widest text-zinc-600 uppercase font-black bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                  {product.productCode}
                </span>
                <Badge className="bg-zinc-50 hover:bg-zinc-50 border border-zinc-200 text-[#0B0A16] text-[10px] font-bold py-0.5 px-2 rounded-full">
                  {product.category || "General"}
                </Badge>
              </div>

              <div>
                <h3 className="text-lg font-bold text-[#0B0A16]">{product.name}</h3>
                {product.description && (
                  <p className="text-zinc-400 text-xs mt-2 leading-relaxed">
                    {product.description}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-zinc-200 grid grid-cols-2 gap-4 text-xs">
                <div className="flex flex-col gap-0.5">
                  <span className="text-zinc-400 font-medium">Registered On</span>
                  <span className="font-semibold text-zinc-700 font-mono flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-zinc-400" />
                    {format(new Date(product.createdAt), "dd MMM yyyy")}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-zinc-400 font-medium">Linked Count</span>
                  <span className="font-bold text-zinc-800 font-mono bg-zinc-100 px-2 py-0.5 rounded w-fit">
                    {productItems.length} Component{productItems.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Actions Panel */}
            <div className="mt-8 space-y-3 pt-6 border-t border-zinc-200">
              <Button
                onClick={() => setIsLinkOpen(true)}
                className="w-full rounded-xl border border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50 text-zinc-700 font-semibold h-11 justify-center gap-2 transition-all"
              >
                <LinkIcon className="h-4 w-4 text-zinc-400" />
                Link Component Item
              </Button>

              <Button
                onClick={() => setIsDeductOpen(true)}
                disabled={productItems.length === 0}
                className="w-full rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold h-11 justify-center gap-2 transition-all shadow-sm"
              >
                <TrendingDown className="h-4 w-4 shrink-0" />
                Apply Flat Deduction
              </Button>
            </div>
          </div>

          {/* Legend Details */}
          <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-5 text-xs text-zinc-500 space-y-3">
            <h4 className="font-bold text-[#0B0A16] flex items-center gap-1.5">
              <Info className="h-4 w-4 text-zinc-500" />
              GST Deduction Guideline
            </h4>
            <ul className="space-y-2 list-disc list-inside">
              <li>
                <strong>Rule 4 (Shared Items):</strong> An item can be linked to multiple parent products. Changes flow through inventory pools dynamically.
              </li>
              <li>
                <strong>Rule 5 (Price Deduction):</strong> Flat deductions apply to linked items independently (e.g. ₹500 discount subtracts ₹500 from each item).
              </li>
            </ul>
          </div>
        </div>

        {/* Right Column: Visual Hierarchy and Grid detail */}
        <div className="space-y-8 lg:col-span-2">
          
          {/* Visual Dependency Tree Graph */}
          <ProductTree product={product} productItems={productItems} />

          {/* List/Table view of linked item elements */}
          <div className="bg-white rounded-2xl border border-zinc-100 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-bold text-[#0B0A16]">Linked Component Breakdown</h4>
              <span className="text-[10px] text-zinc-400 font-mono">Isolated Workspace</span>
            </div>

            {productItems.length === 0 ? (
              <div className="py-10 text-center text-zinc-400 text-xs italic">
                No components mapped to this product catalog. Link an item above to get started.
              </div>
            ) : (
              <div className="border border-zinc-100 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-semibold">
                      <th className="p-3">Item Code</th>
                      <th className="p-3">Component Name</th>
                      <th className="p-3 text-right">Sale Price</th>
                      <th className="p-3 text-center">GST %</th>
                      <th className="p-3 text-center">Is Shared</th>
                      <th className="p-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productItems.map((pi) => {
                      const item = pi.item;
                      return (
                        <tr key={pi.id} className="border-b border-zinc-50 hover:bg-zinc-50/50">
                          <td className="p-3 font-mono font-bold text-zinc-500">{item.itemCode}</td>
                          <td className="p-3 font-semibold text-zinc-700">{item.name}</td>
                          <td className="p-3 text-right font-mono font-bold">₹{item.salePrice.toFixed(2)}</td>
                          <td className="p-3 text-center font-mono font-medium">{item.gstRate}%</td>
                          <td className="p-3 text-center">
                            {pi.isShared ? (
                              <Badge className="bg-emerald-50 text-emerald-600 hover:bg-emerald-50 border-none font-bold text-[9px]">
                                Shared
                              </Badge>
                            ) : (
                              <span className="text-zinc-400 text-[10px]">-</span>
                            )}
                          </td>
                          <td className="p-3 text-center">
                            <Button
                              size="icon"
                              variant="ghost"
                              disabled={isRemovingItem}
                              onClick={() => handleUnlinkItem(item.id)}
                              className="h-7 w-7 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Deduction Modal Trigger */}
      <DeductionModal
        isOpen={isDeductOpen}
        onClose={() => setIsDeductOpen(false)}
        productId={productId}
        productName={product.name}
        productItems={productItems}
      />

      {/* Link Item Dialog */}
      <Dialog open={isLinkOpen} onOpenChange={setIsLinkOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-zinc-200 rounded-2xl shadow-xl p-6">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold text-[#0B0A16]">Link Component Item</DialogTitle>
            <DialogDescription className="text-zinc-500 text-xs">
              Link an existing inventory item to this product model. This item will absorb any product deductions under Rule 5.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleLinkItem} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label className="text-xs font-bold text-[#0B0A16]">
                Select Inventory Item
              </Label>
              {isItemsLoading ? (
                <div className="flex items-center gap-2 text-xs text-zinc-400 py-2">
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Retrieving catalog items...
                </div>
              ) : unlinkedItems.length === 0 ? (
                <div className="text-xs text-zinc-500 bg-zinc-50 border border-zinc-200 rounded-lg p-3 italic">
                  All active catalog items are already mapped to this product dependency.
                </div>
              ) : (
                <Select
                  value={selectedItemId}
                  onValueChange={(val) => setSelectedItemId(val || "")}
                >
                  <SelectTrigger className="w-full border-zinc-200 focus:ring-zinc-950 rounded-xl h-10 text-sm">
                    <SelectValue placeholder="Choose an item component..." />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-zinc-200 rounded-xl shadow-lg">
                    {unlinkedItems.map((item) => (
                      <SelectItem 
                        key={item.id} 
                        value={item.id}
                        className="text-xs hover:bg-zinc-50 cursor-pointer rounded-lg font-medium"
                      >
                        {item.itemCode} - {item.name} (₹{item.salePrice.toFixed(2)})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <DialogFooter className="pt-2 gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setIsLinkOpen(false)}
                className="rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50 h-10 px-4"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isAddingItem || !selectedItemId}
                className="rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-bold h-10 px-4 transition-colors"
              >
                {isAddingItem ? "Linking..." : "Confirm & Link"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
