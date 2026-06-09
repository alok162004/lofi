"use client";

import React, { useState } from "react";
import { useProducts, Product } from "@/hooks/useProducts";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Plus,
  Search,
  Package,
  Edit3,
  Trash2,
  Loader2,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const productSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string().optional(),
});

type ProductFormValues = z.infer<typeof productSchema>;

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const { getProducts, createProduct, updateProduct, deleteProduct, isCreating, isUpdating } =
    useProducts();
  const { data: products = [], isLoading } = getProducts({ search });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any,
  });

  const onSubmit = async (data: ProductFormValues) => {
    try {
      if (selectedProduct) {
        await updateProduct({ id: selectedProduct.id, ...data });
      } else {
        await createProduct(data);
      }
      setIsCreateOpen(false);
      setSelectedProduct(null);
      reset();
    } catch {
      /* errors handled by hook */
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm text-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2">
              Catalog & Bundles
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">
            Products
          </h1>
          <p className="text-zinc-500 text-xs md:text-sm max-w-xl">
            Manage product bundles and link inventory items to them.
          </p>
        </div>

        <Dialog
          open={isCreateOpen}
          onOpenChange={(o) => {
            setIsCreateOpen(o);
            if (!o) {
              setSelectedProduct(null);
              reset();
            }
          }}
        >
          <DialogTrigger
            render={
              <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl flex items-center gap-2 h-10 px-5">
                <Plus className="h-4 w-4" />
                Add Product
              </Button>
            }
          />
          <DialogContent className="sm:max-w-md bg-white border border-zinc-200 rounded-2xl shadow-lg">
            <DialogHeader>
              <DialogTitle className="text-[#0B0A16] font-bold">
                {selectedProduct ? "Edit Product" : "Add New Product"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="name">Product Name *</Label>
                <Input id="name" placeholder="e.g. Premium Spice Pack" {...register("name")} className="rounded-xl border-zinc-200" />
                {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="category">Category</Label>
                <Input id="category" placeholder="e.g. Grocery, Electronics" {...register("category")} className="rounded-xl border-zinc-200" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="description">Description</Label>
                <Input id="description" placeholder="Short description…" {...register("description")} className="rounded-xl border-zinc-200" />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)} className="rounded-xl border-zinc-200">
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isCreating || isUpdating}
                  className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl px-4"
                >
                  {(isCreating || isUpdating) ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving…
                    </span>
                  ) : selectedProduct ? "Update Product" : "Add Product"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
        <Input
          placeholder="Search products…"
          className="pl-9 rounded-xl border-zinc-200"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-zinc-900" />
        </div>
      ) : products.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center bg-white border border-zinc-200 rounded-2xl shadow-sm">
          <Package className="h-12 w-12 text-zinc-200 mb-3" />
          <p className="text-sm font-bold text-[#0B0A16]">No products yet</p>
          <p className="text-xs text-zinc-400 mt-1">Create your first product bundle to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <Link href={`/products/${product.id}`} className="font-bold text-zinc-700 hover:text-zinc-500 transition-colors">
                    {product.name}
                  </Link>
                  <p className="text-xs font-mono text-zinc-300 mt-0.5">{product.productCode}</p>
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-zinc-400 hover:text-[#0B0A16] rounded-xl"
                    onClick={() => {
                      setSelectedProduct(product);
                      setIsCreateOpen(true);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-zinc-400 hover:text-red-500 rounded-xl"
                    onClick={() => deleteProduct(product.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
              {product.category && (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-500">
                  <Tag className="h-2.5 w-2.5" /> {product.category}
                </span>
              )}
              {product.description && (
                <p className="text-xs text-zinc-400 mt-2 line-clamp-2">{product.description}</p>
              )}
              <div className="mt-4 pt-3 border-t border-zinc-100">
                <Link href={`/products/${product.id}`}>
                  <Button variant="outline" size="sm" className="w-full text-xs rounded-xl border-zinc-200">
                    Manage Items →
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
