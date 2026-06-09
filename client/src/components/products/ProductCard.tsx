"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Package, Layers, ChevronRight, Share2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/types/product.types";

interface ProductCardProps {
  product: Product & {
    _count?: { productItems?: number };
    productItems?: Array<{ isShared: boolean }>;
  };
  index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const itemCount = product._count?.productItems ?? product.productItems?.length ?? 0;
  const sharedCount = product.productItems?.filter((pi) => pi.isShared).length ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/products/${product.id}`}>
        <div className="group relative bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-zinc-400 transition-all duration-200 cursor-pointer overflow-hidden">
          {/* Accent top bar */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-zinc-900 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-t-2xl" />

          <div className="flex items-start justify-between gap-3">
            {/* Icon + name */}
            <div className="flex items-start gap-3 min-w-0">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-zinc-100 flex items-center justify-center">
                <Package className="h-5 w-5 text-zinc-900" />
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-[#0B0A16] text-sm leading-tight truncate">
                  {product.name}
                </h3>
                <span className="font-mono text-[10px] text-zinc-400 font-semibold">
                  {product.productCode}
                </span>
                {product.description && (
                  <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2">
                    {product.description}
                  </p>
                )}
              </div>
            </div>

            <ChevronRight className="h-4 w-4 text-zinc-300 group-hover:text-zinc-900 flex-shrink-0 mt-0.5 transition-colors" />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between mt-4 pt-3 border-t border-zinc-200">
            <div className="flex items-center gap-1.5 text-zinc-500">
              <Layers className="h-3.5 w-3.5" />
              <span className="text-xs font-semibold">
                {itemCount} item{itemCount !== 1 ? "s" : ""}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {product.category && (
                <Badge
                  variant="outline"
                  className="text-[10px] text-zinc-500 border-zinc-200 bg-zinc-50 font-medium px-2 py-0 rounded-full"
                >
                  {product.category}
                </Badge>
              )}
              {sharedCount > 0 && (
                <Badge className="text-[10px] bg-zinc-100 text-zinc-800 border-none font-semibold px-2 py-0 flex items-center gap-1 rounded-full">
                  <Share2 className="h-2.5 w-2.5" />
                  {sharedCount} shared
                </Badge>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
