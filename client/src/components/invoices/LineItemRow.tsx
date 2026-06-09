"use client";

import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { DraftLineItem } from "@/types/invoice.types";
import type { Item } from "@/types/item.types";
import { calculateGST } from "@/lib/gst";

interface LineItemRowProps {
  row: DraftLineItem;
  rowIndex: number;
  items: Item[];
  isInterState: boolean;
  onUpdate: (id: string, patch: Partial<DraftLineItem>) => void;
  onRemove: (id: string) => void;
}

export default function LineItemRow({
  row,
  rowIndex,
  items,
  isInterState,
  onUpdate,
  onRemove,
}: LineItemRowProps) {
  const { cgst, sgst, igst, priceAfterGst } = calculateGST(
    row.price * row.quantity,
    row.gstRate,
    isInterState
  );

  const lineTotal = priceAfterGst;

  const handleItemSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = items.find((i) => i.id === e.target.value);
    if (!selected) return;
    onUpdate(row._id, {
      itemId: selected.id,
      name: selected.name,
      price: selected.salePrice,
      unit: selected.unit,
      gstRate: selected.gstRate,
    });
  };

  return (
    <tr className="border-b border-zinc-200 hover:bg-zinc-50/50 transition-colors group">
      {/* # */}
      <td className="py-3 px-3 text-xs text-zinc-400 font-semibold w-10">
        {rowIndex + 1}
      </td>

      {/* Item selector */}
      <td className="py-2 px-2 min-w-[180px]">
        <select
          value={row.itemId}
          onChange={handleItemSelect}
          className="w-full text-xs border border-zinc-200 rounded-xl px-3 py-2 focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 bg-white text-[#0B0A16] font-medium"
        >
          <option value="" disabled>
            Search item...
          </option>
          {items.map((item) => (
            <option key={item.id} value={item.id}>
              {item.itemCode} · {item.name}
            </option>
          ))}
        </select>
      </td>

      {/* Qty */}
      <td className="py-2 px-2 w-20">
        <Input
          type="number"
          min={1}
          step="any"
          value={row.quantity}
          onChange={(e) => onUpdate(row._id, { quantity: parseFloat(e.target.value) || 1 })}
          className="text-xs h-9 text-center border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
        />
      </td>

      {/* Unit */}
      <td className="py-2 px-2 w-20">
        <Input
          type="text"
          value={row.unit}
          onChange={(e) => onUpdate(row._id, { unit: e.target.value })}
          className="text-xs h-9 text-center border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
          placeholder="pcs"
        />
      </td>

      {/* Price */}
      <td className="py-2 px-2 w-28">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-xs">₹</span>
          <Input
            type="number"
            min={0}
            step="any"
            value={row.price}
            onChange={(e) => onUpdate(row._id, { price: parseFloat(e.target.value) || 0 })}
            className="text-xs h-9 pl-6 border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
          />
        </div>
      </td>

      {/* Weight (optional) */}
      <td className="py-2 px-2 w-20">
        <Input
          type="number"
          min={0}
          step="any"
          value={row.weight ?? ""}
          onChange={(e) =>
            onUpdate(row._id, {
              weight: e.target.value ? parseFloat(e.target.value) : undefined,
            })
          }
          placeholder="kg"
          className="text-xs h-9 text-center border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
        />
      </td>

      {/* GST % */}
      <td className="py-2 px-2 w-20">
        <Input
          type="number"
          min={0}
          max={28}
          step="any"
          value={row.gstRate}
          onChange={(e) => onUpdate(row._id, { gstRate: parseFloat(e.target.value) || 0 })}
          className="text-xs h-9 text-center border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
        />
      </td>

      {/* GST breakdown (read-only) */}
      <td className="py-2 px-3 w-28 text-right">
        <div className="text-[10px] text-zinc-400 space-y-0.5">
          {isInterState ? (
            <div>IGST: ₹{igst.toFixed(2)}</div>
          ) : (
            <>
              <div>CGST: ₹{cgst.toFixed(2)}</div>
              <div>SGST: ₹{sgst.toFixed(2)}</div>
            </>
          )}
        </div>
      </td>

      {/* Line total (read-only) */}
      <td className="py-2 px-3 w-28 text-right">
        <span className="text-sm font-bold text-[#0B0A16] font-mono">
          ₹{lineTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </td>

      {/* Remove */}
      <td className="py-2 px-2 w-10">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onRemove(row._id)}
          className="h-8 w-8 text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all rounded-xl"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </Button>
      </td>
    </tr>
  );
}
