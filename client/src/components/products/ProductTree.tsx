"use client";

import React from "react";
import { Item } from "@/hooks/useItems";
import { 
  Package, 
  Boxes, 
  Share2, 
  Layers, 
  ArrowRight,
  HelpCircle,
  Percent
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ProductTreeProps {
  product: {
    id: string;
    productCode: string;
    name: string;
    description?: string;
    category?: string;
  };
  productItems: {
    id: string;
    productId: string;
    itemId: string;
    isShared: boolean;
    item: Item;
  }[];
}

export default function ProductTree({ product, productItems = [] }: ProductTreeProps) {
  return (
    <TooltipProvider>
      <div className="w-full bg-white rounded-2xl border border-zinc-200 p-6 md:p-8 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h3 className="text-lg font-bold text-[#0B0A16] flex items-center gap-2">
              <Layers className="h-5 w-5 text-zinc-900" />
              Product dependency Tree
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Visual dependency map showing parent product linked to child inventory components.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-900 animate-pulse" />
            <span className="text-xs font-semibold text-zinc-500">Live Schema Map</span>
          </div>
        </div>

        {/* Tree Container */}
        <div className="relative flex flex-col lg:flex-row items-center justify-between gap-12 lg:gap-16 xl:gap-24 py-4">
          
          {/* Left Node: Parent Product */}
          <div className="relative z-10 w-full lg:w-72 shrink-0">
            <div className="group relative rounded-2xl bg-[#0B0A16] p-6 text-white shadow-xl hover:shadow-2xl hover:shadow-zinc-950/20 transition-all duration-300 border border-white/10">
              <div className="absolute -top-3 left-6">
                <Badge className="bg-zinc-800 text-white border-none font-bold text-[10px] tracking-wider uppercase py-0.5 px-2.5 shadow-sm rounded-full">
                  {product.category || "General"}
                </Badge>
              </div>

              <div className="mt-2 flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-300 group-hover:scale-105 transition-transform duration-300">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-zinc-400 uppercase font-bold">
                    {product.productCode}
                  </span>
                  <h4 className="text-base font-bold text-white leading-tight group-hover:text-zinc-200 transition-colors duration-300">
                    {product.name}
                  </h4>
                </div>
              </div>

              {product.description && (
                <p className="mt-4 text-xs text-white/60 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              )}

              <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-white/40">
                <span>Linked Items</span>
                <span className="font-bold text-white font-mono bg-white/5 px-2 py-0.5 rounded-md">
                  {productItems.length}
                </span>
              </div>
            </div>

            {/* Visual indicator lines on wide screens */}
            <div className="hidden lg:block absolute top-1/2 -right-12 xl:-right-16 w-12 xl:w-16 h-px border-t border-dashed border-zinc-200" />
          </div>

          {/* Right Nodes: Linked Items List */}
          <div className="relative flex-1 w-full flex flex-col gap-4">
            
            {/* Visual connector bar on wide screens */}
            {productItems.length > 1 && (
              <div className="hidden lg:block absolute -left-12 xl:-left-16 top-6 bottom-6 w-px border-l border-dashed border-zinc-200" />
            )}

            {productItems.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-8 border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/50">
                <Boxes className="h-8 w-8 text-zinc-300 mb-2" />
                <span className="text-xs text-zinc-400 font-medium">No items assigned to this product</span>
                <p className="text-[10px] text-zinc-400 mt-1 text-center max-w-[200px]">
                  Add items to visualize item dependencies and deductions.
                </p>
              </div>
            ) : (
              productItems.map((pi) => {
                const item = pi.item;
                const isShared = pi.isShared;

                return (
                  <div key={pi.id} className="relative z-10 group flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-zinc-200 hover:border-zinc-350 bg-white hover:bg-zinc-50/50 shadow-sm hover:shadow-md transition-all duration-300">
                    
                    {/* SVG Curve connector for wide screens */}
                    <div className="hidden lg:block absolute top-1/2 -left-12 xl:-left-16 w-12 xl:w-16 h-px border-t border-dashed border-zinc-200" />

                    <div className="flex items-start sm:items-center gap-3">
                      <div className="h-9 w-9 rounded-xl bg-zinc-50 border border-zinc-200 flex items-center justify-center text-zinc-500 group-hover:bg-[#0B0A16] group-hover:text-white transition-colors duration-300">
                        <Boxes className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-zinc-400 font-bold">
                            {item.itemCode}
                          </span>
                          {isShared && (
                            <Tooltip>
                              <TooltipTrigger
                                render={
                                  <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-[9px] py-0 px-1.5 flex items-center gap-1 select-none cursor-pointer rounded-full">
                                    <Share2 className="h-2.5 w-2.5" />
                                    Shared Item
                                  </Badge>
                                }
                              />
                              <TooltipContent className="bg-[#0B0A16] border-none text-white text-xs max-w-xs p-2 rounded-lg">
                                <span className="font-semibold text-zinc-400">Rule 4 Triggered:</span> This is a shared component linked across multiple parent products in the business tenant.
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                        <h5 className="text-sm font-bold text-[#0B0A16] group-hover:text-zinc-700 transition-colors duration-300 mt-0.5">
                          {item.name}
                        </h5>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-6 pt-3 sm:pt-0 border-t sm:border-none border-zinc-200">
                      
                      {/* Price Parameters */}
                      <div className="flex items-center gap-4 text-right">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold">Sale Price</span>
                          <span className="text-xs font-bold text-[#0B0A16] font-mono">₹{item.salePrice.toFixed(2)}</span>
                        </div>

                        <div className="flex flex-col">
                          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold">GST Rate</span>
                          <span className="text-xs font-bold text-zinc-600 font-mono flex items-center justify-end">
                            {item.gstRate}% <Percent className="h-2.5 w-2.5 inline-block text-zinc-400 ml-0.5" />
                          </span>
                        </div>

                        <div className="flex flex-col">
                          <span className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold">Stock Level</span>
                          <span className={`text-xs font-bold font-mono ${item.currentStock <= item.lowStockAlert ? "text-amber-500 font-black animate-pulse" : "text-zinc-600"}`}>
                            {item.currentStock} {item.unit}
                          </span>
                        </div>
                      </div>

                      {/* Detail Link arrow */}
                      <div className="h-6 w-6 rounded-full bg-zinc-50 border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-[#0B0A16] hover:bg-zinc-100 transition-colors duration-300">
                        <ArrowRight className="h-3.5 w-3.5" />
                      </div>
                    </div>

                  </div>
                );
              })
            )}

          </div>

        </div>
      </div>
    </TooltipProvider>
  );
}
