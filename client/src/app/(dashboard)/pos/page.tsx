"use client";

import React, { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";
import {
  Search,
  ShoppingCart,
  Trash2,
  Plus,
  Minus,
  Zap,
  Printer,
  RotateCcw,
  Package,
  IndianRupee,
  CheckCircle2,
  Loader2,
  Tag,
  X,
  User,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

// ─── Types ────────────────────────────────────────────────────────
interface Item {
  id: string; name: string; salePrice: number; gstRate: number;
  unit: string; currentStock: number; itemType: string; category: string | null;
}

interface CartItem extends Item { qty: number; lineTotal: number; lineGst: number; }

interface Party { id: string; name: string; phone: string | null; }

// ─── Helpers ─────────────────────────────────────────────────────
const calcLine = (item: Item, qty: number) => {
  const base = item.salePrice * qty;
  const gst  = +(base * item.gstRate / 100).toFixed(2);
  return { lineTotal: +(base + gst).toFixed(2), lineGst: gst };
};

// ─── Cart Item Row ────────────────────────────────────────────────
function CartRow({ item, onQty, onRemove }: {
  item: CartItem;
  onQty: (id: string, qty: number) => void;
  onRemove: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-3 py-3 border-b border-zinc-50 group">
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-[#0B0A16] truncate">{item.name}</p>
        <p className="text-[10px] text-zinc-400">{formatCurrency(item.salePrice)} × {item.qty} | GST {item.gstRate}%</p>
      </div>
      <div className="flex items-center gap-1 flex-shrink-0">
        <button onClick={() => onQty(item.id, item.qty - 1)}
          className="h-6 w-6 rounded-md bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 transition-colors">
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-8 text-center text-sm font-bold text-[#0B0A16]">{item.qty}</span>
        <button onClick={() => onQty(item.id, item.qty + 1)}
          className="h-6 w-6 rounded-md bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-600 transition-colors">
          <Plus className="h-3 w-3" />
        </button>
      </div>
      <div className="text-right flex-shrink-0 w-20">
        <p className="text-sm font-bold text-[#0B0A16]">{formatCurrency(item.lineTotal)}</p>
        <p className="text-[10px] text-zinc-400">incl. GST</p>
      </div>
      <button onClick={() => onRemove(item.id)}
        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-all">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

// ─── Success overlay ──────────────────────────────────────────────
function SuccessOverlay({ invoiceNo, onClose }: { invoiceNo: string; onClose: () => void }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-white rounded-3xl shadow-2xl p-10 flex flex-col items-center gap-4 max-w-xs w-full mx-4"
        onClick={(e) => e.stopPropagation()}>
        <div className="h-16 w-16 rounded-2xl bg-emerald-50 flex items-center justify-center">
          <CheckCircle2 className="h-9 w-9 text-emerald-500" />
        </div>
        <div className="text-center">
          <p className="text-xl font-black text-[#0B0A16]">Bill Created!</p>
          <p className="text-sm text-zinc-500 mt-1">Invoice <span className="font-bold text-[#7C3AED]">{invoiceNo}</span></p>
        </div>
        <button onClick={onClose}
          className="w-full h-10 rounded-xl bg-[#7C3AED] text-white text-sm font-bold hover:bg-[#6D28D9] transition-colors">
          New Bill
        </button>
      </div>
    </div>
  );
}

// ─── Main POS Page ────────────────────────────────────────────────
export default function POSPage() {
  const queryClient = useQueryClient();
  const searchRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedParty, setSelectedParty] = useState<Party | null>(null);
  const [partySearch, setPartySearch] = useState("");
  const [showPartyDropdown, setShowPartyDropdown] = useState(false);
  const [successInvoice, setSuccessInvoice] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  // Auto-focus search on load
  useEffect(() => { searchRef.current?.focus(); }, []);

  // Items query
  const { data: items = [] } = useQuery<Item[]>({
    queryKey: ["items-pos"],
    queryFn: async () => { const r = await api.get("/items"); return r.data.data; },
  });

  // Parties query
  const { data: parties = [] } = useQuery<Party[]>({
    queryKey: ["parties-pos"],
    queryFn: async () => { const r = await api.get("/parties"); return r.data.data?.map((p: any) => ({ id: p.id, name: p.name, phone: p.phone })); },
  });

  // Filtered items
  const filteredItems = items.filter((i) =>
    i.name.toLowerCase().includes(search.toLowerCase()) ||
    (i.category || "").toLowerCase().includes(search.toLowerCase())
  ).slice(0, 20);

  // Filtered parties
  const filteredParties = parties.filter((p) =>
    p.name.toLowerCase().includes(partySearch.toLowerCase())
  ).slice(0, 8);

  // Cart operations
  const addToCart = (item: Item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.id === item.id);
      if (existing) {
        return prev.map((c) => c.id === item.id
          ? { ...c, qty: c.qty + 1, ...calcLine(item, c.qty + 1) } : c);
      }
      return [...prev, { ...item, qty: 1, ...calcLine(item, 1) }];
    });
    setSearch("");
    searchRef.current?.focus();
  };

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) { removeFromCart(id); return; }
    setCart((prev) => prev.map((c) => c.id === id ? { ...c, qty, ...calcLine(c, qty) } : c));
  };

  const removeFromCart = (id: string) => setCart((prev) => prev.filter((c) => c.id !== id));

  const clearCart = () => { setCart([]); setSelectedParty(null); setDiscount(0); setSearch(""); };

  // Totals
  const subtotal    = cart.reduce((s, c) => s + c.salePrice * c.qty, 0);
  const totalGst    = cart.reduce((s, c) => s + c.lineGst, 0);
  const grandTotal  = Math.max(0, subtotal + totalGst - discount);

  // Create invoice mutation
  const { data: bizInfo } = useQuery({
    queryKey: ["me"],
    queryFn: async () => { const r = await api.get("/auth/me"); return r.data.data; },
  });

  const createBillMutation = useMutation({
    mutationFn: async () => {
      // Need a party — create/use walk-in if none selected
      let partyId = selectedParty?.id;
      if (!partyId) {
        // Create or find "Walk-in Customer"
        const partiesData = await api.get("/parties");
        const walkIn = partiesData.data.data?.find((p: any) => p.name === "Walk-in Customer");
        if (walkIn) {
          partyId = walkIn.id;
        } else {
          const newParty = await api.post("/parties", {
            name: "Walk-in Customer", type: "CUSTOMER",
          });
          partyId = newParty.data.data.id;
          queryClient.invalidateQueries({ queryKey: ["parties-pos"] });
        }
      }

      const lineItems = cart.map((c) => ({
        itemId: c.id, name: c.name, quantity: c.qty,
        price: c.salePrice, unit: c.unit, gstRate: c.gstRate,
        igst: 0, cgst: c.lineGst / 2, sgst: c.lineGst / 2,
        discount: 0,
      }));

      const payload = {
        partyId,
        type: "SALE",
        invoiceDate: new Date().toISOString(),
        lineItems,
        notes: "POS Quick Bill",
        globalDiscount: discount,
      };

      const r = await api.post("/invoices", payload);
      return r.data.data;
    },
    onSuccess: (data) => {
      setSuccessInvoice(data.invoiceNumber);
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      clearCart();
    },
    onError: (e: any) => toast.error(e.response?.data?.message || "Failed to create bill"),
  });

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] gap-0">
      {/* Success overlay */}
      {successInvoice && <SuccessOverlay invoiceNo={successInvoice} onClose={() => setSuccessInvoice(null)} />}

      {/* Header */}
      <div className="flex items-center justify-between mb-4 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16] flex items-center gap-2">
            <Zap className="h-6 w-6 text-[#7C3AED]" /> Quick Billing
          </h1>
          <p className="text-zinc-500 text-sm mt-0.5">Counter POS — add items and charge customers fast.</p>
        </div>
        <Badge className="bg-violet-50 text-violet-700 border-violet-100 border text-[10px] font-bold">
          {cart.length} item{cart.length !== 1 ? "s" : ""} in cart
        </Badge>
      </div>

      <div className="flex gap-5 flex-1 min-h-0">
        {/* ── LEFT: Item Search ── */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Search bar */}
          <div className="relative mb-4 flex-shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
            <Input
              ref={searchRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search items by name or category..."
              className="pl-9 h-11 border-zinc-200 rounded-xl focus-visible:ring-[#7C3AED] text-sm"
              autoComplete="off"
            />
          </div>

          {/* Item grid */}
          <div className="flex-1 overflow-y-auto">
            {filteredItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 gap-2 text-zinc-400">
                <Package className="h-8 w-8 text-zinc-200" />
                <p className="text-sm">{search ? "No items found" : "Start typing to search items"}</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
                {filteredItems.map((item) => (
                  <button key={item.id} onClick={() => addToCart(item)}
                    className="bg-white border border-zinc-100 rounded-xl p-4 text-left hover:border-[#7C3AED]/40 hover:shadow-md hover:bg-violet-50/30 transition-all duration-150 group active:scale-95">
                    <div className="h-9 w-9 rounded-lg bg-violet-50 flex items-center justify-center mb-3 group-hover:bg-violet-100 transition-colors">
                      <Package className="h-4 w-4 text-[#7C3AED]" />
                    </div>
                    <p className="text-xs font-bold text-[#0B0A16] leading-tight mb-1 line-clamp-2">{item.name}</p>
                    {item.category && (
                      <p className="text-[10px] text-zinc-400 mb-2 flex items-center gap-1">
                        <Tag className="h-2.5 w-2.5" />{item.category}
                      </p>
                    )}
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-black text-[#7C3AED]">{formatCurrency(item.salePrice)}</p>
                      <span className="text-[9px] text-zinc-400 bg-zinc-50 px-1.5 py-0.5 rounded font-mono">
                        {item.unit}
                      </span>
                    </div>
                    {item.itemType === "PRODUCT" && (
                      <p className="text-[10px] text-zinc-400 mt-1">
                        Stock: <span className={item.currentStock <= 5 ? "text-red-500 font-bold" : "text-zinc-500"}>{item.currentStock}</span>
                      </p>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT: Cart ── */}
        <div className="w-80 flex-shrink-0 flex flex-col bg-white rounded-2xl border border-zinc-100 shadow-sm overflow-hidden">
          {/* Cart header */}
          <div className="px-5 py-4 border-b border-zinc-50 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-[#7C3AED]" />
              <span className="font-bold text-sm text-[#0B0A16]">Current Bill</span>
            </div>
            {cart.length > 0 && (
              <button onClick={clearCart}
                className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-red-500 transition-colors">
                <RotateCcw className="h-3 w-3" /> Clear
              </button>
            )}
          </div>

          {/* Party selector */}
          <div className="px-4 py-3 border-b border-zinc-50 flex-shrink-0 relative">
            <div className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-zinc-400 flex-shrink-0" />
              {selectedParty ? (
                <div className="flex items-center justify-between flex-1">
                  <span className="text-xs font-semibold text-[#0B0A16]">{selectedParty.name}</span>
                  <button onClick={() => { setSelectedParty(null); setPartySearch(""); }}
                    className="text-zinc-300 hover:text-red-400 transition-colors">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <input
                  value={partySearch}
                  onChange={(e) => { setPartySearch(e.target.value); setShowPartyDropdown(true); }}
                  onFocus={() => setShowPartyDropdown(true)}
                  onBlur={() => setTimeout(() => setShowPartyDropdown(false), 200)}
                  placeholder="Walk-in Customer (optional)"
                  className="text-xs flex-1 outline-none text-zinc-600 placeholder:text-zinc-400 bg-transparent"
                />
              )}
            </div>
            {/* Party dropdown */}
            {showPartyDropdown && filteredParties.length > 0 && !selectedParty && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white border border-zinc-200 rounded-xl shadow-lg z-10 overflow-hidden">
                {filteredParties.map((p) => (
                  <button key={p.id} onMouseDown={() => { setSelectedParty(p); setPartySearch(""); setShowPartyDropdown(false); }}
                    className="w-full text-left px-4 py-2.5 text-xs font-semibold text-zinc-700 hover:bg-violet-50 hover:text-[#7C3AED] transition-colors">
                    {p.name}
                    {p.phone && <span className="text-zinc-400 font-normal ml-2">{p.phone}</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Cart items */}
          <div className="flex-1 overflow-y-auto px-4">
            {cart.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-300 py-10">
                <ShoppingCart className="h-10 w-10" />
                <p className="text-xs font-medium">Add items to start billing</p>
              </div>
            ) : (
              cart.map((item) => (
                <CartRow key={item.id} item={item} onQty={updateQty} onRemove={removeFromCart} />
              ))
            )}
          </div>

          {/* Totals & Checkout */}
          {cart.length > 0 && (
            <div className="px-4 py-4 border-t border-zinc-100 flex-shrink-0 space-y-3">
              {/* Discount */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500 flex-1">Discount (₹)</span>
                <input
                  type="number" min={0} value={discount}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  className="w-20 text-xs border border-zinc-200 rounded-lg px-2 py-1.5 text-right font-mono focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/30"
                />
              </div>

              {/* Summary */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-zinc-500">
                  <span>Subtotal</span><span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-zinc-500">
                  <span>GST</span><span>{formatCurrency(totalGst)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span><span>-{formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-[#0B0A16] text-sm border-t border-zinc-100 pt-2 mt-1">
                  <span>Total</span><span className="text-[#7C3AED]">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              {/* Charge button */}
              <Button
                onClick={() => createBillMutation.mutate()}
                disabled={createBillMutation.isPending || cart.length === 0}
                className="w-full h-12 rounded-xl bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-black text-sm gap-2 shadow-lg shadow-violet-200"
              >
                {createBillMutation.isPending
                  ? <><Loader2 className="h-4 w-4 animate-spin" />Processing...</>
                  : <><IndianRupee className="h-4 w-4" />Charge {formatCurrency(grandTotal)}</>}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
