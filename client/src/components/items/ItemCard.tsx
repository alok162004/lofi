"use client";

import { motion } from "framer-motion";
import { Package2, AlertTriangle, Share2, Tag, Percent, ArrowUpDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import SharedItemBadge from "@/components/products/SharedItemBadge";
import type { Item } from "@/types/item.types";

interface ItemCardProps {
  item: Item;
  index?: number;
  onClick?: () => void;
  /** If true renders a selectable card (e.g., in add-item-to-product dialog) */
  selectable?: boolean;
  selected?: boolean;
}

function StockStatusBadge({ item }: { item: Item }) {
  if (item.itemType === "SERVICE") {
    return (
      <Badge className="text-[10px] bg-sky-50 text-sky-700 border border-sky-200 shadow-none font-semibold px-2 py-0 rounded-full">
        Service
      </Badge>
    );
  }

  if (item.currentStock === 0) {
    return (
      <Badge className="text-[10px] bg-red-50 text-red-700 border border-red-200 shadow-none font-semibold px-2 py-0 rounded-full">
        Out of Stock
      </Badge>
    );
  }
  if (item.currentStock <= item.lowStockAlert) {
    return (
      <Badge className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 shadow-none font-semibold px-2 py-0 flex items-center gap-1 rounded-full">
        <AlertTriangle className="h-2.5 w-2.5" />
        Low Stock
      </Badge>
    );
  }
  return (
    <Badge className="text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-none font-semibold px-2 py-0 rounded-full">
      In Stock
    </Badge>
  );
}

export default function ItemCard({
  item,
  index = 0,
  onClick,
  selectable = false,
  selected = false,
}: ItemCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      onClick={onClick}
      className={`
        relative bg-white border border-zinc-200 rounded-2xl p-4 transition-all duration-200 overflow-hidden
        ${selectable ? "cursor-pointer" : ""}
        ${selected
          ? "border-zinc-950 ring-2 ring-zinc-950/20 shadow-md"
          : "border-zinc-200 shadow-sm hover:shadow-md hover:border-zinc-400"}
      `}
    >
      {/* Left accent bar */}
      {item.isShared && (
        <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-zinc-900 rounded-l-2xl" />
      )}

      <div className={`flex items-start gap-3 ${item.isShared ? "pl-2" : ""}`}>
        {/* Icon */}
        <div
          className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center
          ${item.itemType === "SERVICE"
            ? "bg-sky-50 text-sky-500"
            : item.currentStock === 0
            ? "bg-red-50 text-red-500"
            : item.currentStock <= item.lowStockAlert
            ? "bg-amber-50 text-amber-500"
            : "bg-zinc-100 text-zinc-900"}`}
        >
          <Package2 className="h-4 w-4" />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-bold text-[#0B0A16] text-sm truncate">{item.name}</h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="font-mono text-[10px] text-zinc-400 font-semibold">{item.itemCode}</span>
                {item.category && (
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-600 font-medium font-sans">
                    {item.category}
                  </span>
                )}
              </div>
            </div>
            {item.isShared && (
              <SharedItemBadge
                compact
                sharedWithProducts={item.productNames}
              />
            )}
          </div>

          {/* Pricing Info */}
          <div className="flex flex-col gap-1 mt-2.5 pt-2 border-t border-dashed border-zinc-100">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
              <div className="flex items-center gap-1">
                <Tag className="h-3.5 w-3.5 text-zinc-400" />
                <span className="text-zinc-400">Sale:</span>
                <span className="font-bold text-[#0B0A16]">
                  ₹{item.salePrice.toLocaleString("en-IN")}
                </span>
                <span className="text-zinc-400 font-medium">/{item.unit}</span>
              </div>
              
              {item.purchasePrice !== undefined && item.purchasePrice !== null && (
                <div className="flex items-center gap-1">
                  <span className="text-zinc-400">Purchase:</span>
                  <span className="font-semibold text-zinc-700">
                    ₹{item.purchasePrice.toLocaleString("en-IN")}
                  </span>
                </div>
              )}

              {item.wholesalePrice !== undefined && item.wholesalePrice !== null && (
                <div className="flex items-center gap-1">
                  <span className="text-zinc-400">Wholesale:</span>
                  <span className="font-semibold text-zinc-700">
                    ₹{item.wholesalePrice.toLocaleString("en-IN")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-1">
              {item.discountOnSale !== undefined && item.discountOnSale !== null && item.discountOnSale > 0 && (
                <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 border shadow-none hover:bg-emerald-50 font-semibold text-[10px] gap-0.5 px-1.5 py-0">
                  <Percent className="h-2.5 w-2.5" />
                  {item.discountOnSale}% Disc.
                </Badge>
              )}
              {item.gstRate > 0 && (
                <span className="text-[10px] text-zinc-400 font-medium">
                  GST {item.gstRate}%
                </span>
              )}
              {item.hsnCode && (
                <span className="text-[10px] text-zinc-400">
                  HSN {item.hsnCode}
                </span>
              )}
            </div>
          </div>

          {/* Stock + status row */}
          <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-zinc-100">
            <span className="text-xs text-zinc-500">
              {item.itemType === "PRODUCT" ? (
                <>
                  Stock:{" "}
                  <span
                    className={`font-bold ${
                      item.currentStock === 0
                        ? "text-red-600"
                        : item.currentStock <= item.lowStockAlert
                        ? "text-amber-600"
                        : "text-[#0B0A16]"
                    }`}
                  >
                    {item.currentStock} {item.unit}
                  </span>
                </>
              ) : (
                <span className="text-zinc-400 italic">Service catalog item</span>
              )}
            </span>
            <StockStatusBadge item={item} />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
