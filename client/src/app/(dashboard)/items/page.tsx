"use client";

import React, { useState } from "react";
import { useItems } from "@/hooks/useItems";
import { useUnits } from "@/hooks/useUnits";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  Plus, 
  Search, 
  AlertTriangle, 
  Edit3, 
  Trash2, 
  SlidersHorizontal,
  Loader2,
  Share2,
  Boxes,
  Tag,
  Package,
  Server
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
  DialogFooter
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import type { Item } from "@/types/item.types";

const itemSchema = z.object({
  itemType: z.enum(["PRODUCT", "SERVICE"]).default("PRODUCT"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  category: z.string().optional(),
  unit: z.string().default("pcs"),
  unitId: z.string().optional(),
  salePrice: z.coerce.number().min(0, "Sale price must be a positive number"),
  purchasePrice: z.preprocess((val) => (val === "" || val === null || val === undefined ? undefined : val), z.coerce.number().optional()),
  wholesalePrice: z.preprocess((val) => (val === "" || val === null || val === undefined ? undefined : val), z.coerce.number().optional()),
  discountOnSale: z.coerce.number().min(0).max(100).default(0),
  weight: z.preprocess((val) => (val === "" || val === null || val === undefined ? undefined : val), z.coerce.number().optional()),
  gstRate: z.coerce.number().default(18),
  hsnCode: z.string().optional(),
  currentStock: z.coerce.number().default(0),
  lowStockAlert: z.coerce.number().default(10),
});

type ItemFormValues = z.infer<typeof itemSchema>;

export default function ItemsPage() {
  const [search, setSearch] = useState("");
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [filterItemType, setFilterItemType] = useState<"PRODUCT" | "SERVICE" | undefined>(undefined);
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);

  // Inline Unit Creation State
  const [showNewUnitForm, setShowNewUnitForm] = useState(false);
  const [newUnitName, setNewUnitName] = useState("");
  const [newUnitAbbr, setNewUnitAbbr] = useState("");

  const { 
    data: items, 
    isLoading, 
    createItem, 
    updateItem, 
    deleteItem, 
    isCreating, 
    isUpdating 
  } = useItems({ 
    search, 
    lowStock: filterLowStock,
    itemType: filterItemType,
    category: filterCategory || undefined
  });

  const { 
    units, 
    createUnit, 
    isCreating: isCreatingUnit 
  } = useUnits();

  // Extract unique categories for filter
  const allItemsQuery = useItems();
  const uniqueCategories = Array.from(
    new Set(allItemsQuery.data.map((i) => i.category).filter(Boolean))
  ) as string[];

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ItemFormValues>({
    resolver: zodResolver(itemSchema) as any,
    defaultValues: {
      itemType: "PRODUCT",
      unit: "pcs",
      unitId: "",
      gstRate: 18,
      currentStock: 0,
      lowStockAlert: 10,
    }
  });

  const watchItemType = watch("itemType", "PRODUCT");

  const onSubmit = async (data: ItemFormValues) => {
    try {
      const payload = {
        ...data,
        purchasePrice: data.purchasePrice === null || isNaN(Number(data.purchasePrice)) ? undefined : Number(data.purchasePrice),
        wholesalePrice: data.wholesalePrice === null || isNaN(Number(data.wholesalePrice)) ? undefined : Number(data.wholesalePrice),
        weight: data.weight === null || isNaN(Number(data.weight)) ? undefined : Number(data.weight),
        unitId: data.unitId || undefined,
      };

      if (selectedItem) {
        await updateItem({ id: selectedItem.id, ...payload });
      } else {
        await createItem(payload);
      }
      setIsCreateOpen(false);
      setSelectedItem(null);
      reset();
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditClick = (item: Item) => {
    setSelectedItem(item);
    reset({
      itemType: item.itemType,
      name: item.name,
      description: item.description || "",
      category: item.category || "",
      unit: item.unit,
      unitId: item.unitId || "",
      salePrice: item.salePrice,
      purchasePrice: item.purchasePrice || undefined,
      wholesalePrice: item.wholesalePrice || undefined,
      discountOnSale: item.discountOnSale || 0,
      weight: item.weight || undefined,
      gstRate: item.gstRate,
      hsnCode: item.hsnCode || "",
      currentStock: item.currentStock,
      lowStockAlert: item.lowStockAlert,
    });
    setIsCreateOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this catalog item?")) {
      try {
        await deleteItem(id);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleCreateOpenChange = (open: boolean) => {
    setIsCreateOpen(open);
    if (!open) {
      setSelectedItem(null);
      setShowNewUnitForm(false);
      reset({
        itemType: "PRODUCT",
        name: "",
        description: "",
        category: "",
        unit: "pcs",
        unitId: "",
        salePrice: 0,
        purchasePrice: undefined,
        wholesalePrice: undefined,
        discountOnSale: 0,
        weight: undefined,
        gstRate: 18,
        currentStock: 0,
        lowStockAlert: 10,
      });
    }
  };

  const handleAddUnit = async () => {
    if (!newUnitName || !newUnitAbbr) return;
    try {
      const created = await createUnit({ 
        name: newUnitName, 
        abbreviation: newUnitAbbr 
      });
      setShowNewUnitForm(false);
      setNewUnitName("");
      setNewUnitAbbr("");
      if (created && created.id) {
        setValue("unitId", created.id);
        setValue("unit", created.abbreviation);
      }
    } catch (err) {
      console.error("Failed to create unit", err);
    }
  };

  // Dashboard quick stats
  const totalItemsCount = allItemsQuery.data.length;
  const productCount = allItemsQuery.data.filter(i => i.itemType === "PRODUCT").length;
  const serviceCount = allItemsQuery.data.filter(i => i.itemType === "SERVICE").length;
  const lowStockCount = allItemsQuery.data.filter(
    i => i.itemType === "PRODUCT" && i.currentStock <= i.lowStockAlert
  ).length;

  return (
    <div className="flex flex-col gap-6">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 bg-white border border-zinc-200 rounded-2xl shadow-sm text-zinc-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge className="bg-zinc-100 text-zinc-800 border-none font-bold text-[9px] uppercase tracking-wider py-0.5 px-2">
              Warehouse & Billing
            </Badge>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0B0A16]">
            Inventory & Services
          </h1>
          <p className="text-zinc-500 text-xs md:text-sm max-w-xl">
            Manage your physical products, service offerings, and billing unit rates.
          </p>
        </div>
        
        <Dialog open={isCreateOpen} onOpenChange={handleCreateOpenChange}>
          <DialogTrigger
            render={
              <Button className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl flex items-center gap-2 font-semibold h-10 px-5">
                <Plus className="h-4 w-4" />
                Add Item / Service
              </Button>
            }
          />
          <DialogContent className="sm:max-w-[550px] rounded-2xl border-zinc-200 bg-white max-h-[90vh] overflow-y-auto shadow-lg p-6">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-[#0B0A16]">
                {selectedItem ? "Modify Catalog Item" : "Add Catalog Item / Service"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
              
              {/* Item Type Selector */}
              <div className="space-y-1.5 bg-zinc-50 p-3 rounded-xl border border-zinc-200">
                <Label className="text-xs font-bold text-[#0B0A16] uppercase tracking-wider">Item Type</Label>
                <div className="flex gap-6 mt-1">
                  <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer text-zinc-700">
                    <input
                      type="radio"
                      value="PRODUCT"
                      checked={watchItemType === "PRODUCT"}
                      className="accent-zinc-900 h-4 w-4"
                      {...register("itemType")}
                    />
                    Product (Physical Inventory)
                  </label>
                  <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer text-zinc-700">
                    <input
                      type="radio"
                      value="SERVICE"
                      checked={watchItemType === "SERVICE"}
                      className="accent-zinc-900 h-4 w-4"
                      {...register("itemType")}
                    />
                    Service (Billing/Labor)
                  </label>
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="name">Item Name *</Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="e.g. 18k Gold Clasp or Design Consulting"
                  className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                  {...register("name")}
                />
                {errors.name && (
                  <p className="text-xs font-semibold text-red-500 mt-0.5">{errors.name.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <Label htmlFor="category">Category</Label>
                  <Input
                    id="category"
                    type="text"
                    placeholder="e.g. Raw Gold, Labor, Consulting"
                    className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                    {...register("category")}
                  />
                </div>
                
                <div className="space-y-1">
                  <Label htmlFor="hsnCode">HSN / SAC Code</Label>
                  <Input
                    id="hsnCode"
                    type="text"
                    placeholder="e.g. 7113 or 9983"
                    className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                    {...register("hsnCode")}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  type="text"
                  placeholder="Additional specs or pricing details"
                  className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
                  {...register("description")}
                />
              </div>

              {/* Pricing Section */}
              <div className="border-t border-zinc-200 pt-3 space-y-3">
                <h4 className="text-xs font-bold text-[#0B0A16] uppercase tracking-wider">Pricing details (₹)</h4>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="salePrice">Sale Price (₹) *</Label>
                    <Input
                      id="salePrice"
                      type="number"
                      step="0.01"
                      placeholder="1200"
                      className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono font-semibold"
                      {...register("salePrice")}
                    />
                    {errors.salePrice && (
                      <p className="text-xs font-semibold text-red-500 mt-0.5">{errors.salePrice.message}</p>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="discountOnSale">Default Sale Discount (%)</Label>
                    <Input
                      id="discountOnSale"
                      type="number"
                      step="0.01"
                      placeholder="0"
                      className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono"
                      {...register("discountOnSale")}
                    />
                    {errors.discountOnSale && (
                      <p className="text-xs font-semibold text-red-500 mt-0.5">{errors.discountOnSale.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <Label htmlFor="purchasePrice">Purchase Price (₹)</Label>
                    <Input
                      id="purchasePrice"
                      type="number"
                      step="0.01"
                      placeholder="1000"
                      className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono text-zinc-600"
                      {...register("purchasePrice")}
                    />
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="wholesalePrice">Wholesale Price (₹)</Label>
                    <Input
                      id="wholesalePrice"
                      type="number"
                      step="0.01"
                      placeholder="1100"
                      className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono text-zinc-600"
                      {...register("wholesalePrice")}
                    />
                  </div>
                </div>
              </div>

              {/* Unit & GST */}
              <div className="grid grid-cols-2 gap-4 border-t border-zinc-200 pt-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="unitId">Unit</Label>
                    <button
                      type="button"
                      onClick={() => setShowNewUnitForm(!showNewUnitForm)}
                      className="text-[10px] font-bold text-zinc-900 hover:text-zinc-700 flex items-center"
                    >
                      {showNewUnitForm ? "Cancel" : "+ Custom Unit"}
                    </button>
                  </div>

                  {showNewUnitForm ? (
                    <div className="flex gap-2 p-2 bg-zinc-50 border border-zinc-200 rounded-xl mt-1 items-end">
                      <div className="flex-1 space-y-0.5">
                        <Label htmlFor="newUnitName" className="text-[9px] text-zinc-500 uppercase">Name</Label>
                        <Input
                          id="newUnitName"
                          placeholder="e.g. Box"
                          className="h-8 text-xs bg-white rounded-lg border-zinc-200"
                          value={newUnitName}
                          onChange={(e) => setNewUnitName(e.target.value)}
                        />
                      </div>
                      <div className="w-16 space-y-0.5">
                        <Label htmlFor="newUnitAbbr" className="text-[9px] text-zinc-500 uppercase">Abbr.</Label>
                        <Input
                          id="newUnitAbbr"
                          placeholder="e.g. box"
                          className="h-8 text-xs bg-white rounded-lg border-zinc-200"
                          value={newUnitAbbr}
                          onChange={(e) => setNewUnitAbbr(e.target.value)}
                        />
                      </div>
                      <Button
                        type="button"
                        className="bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] h-8 px-3 rounded-xl"
                        onClick={handleAddUnit}
                        disabled={isCreatingUnit || !newUnitName || !newUnitAbbr}
                      >
                        Add
                      </Button>
                    </div>
                  ) : (
                    <select
                      id="unitId"
                      className="w-full h-10 border border-zinc-200 focus:border-zinc-500 rounded-xl px-3 bg-white text-sm"
                      {...register("unitId")}
                      onChange={(e) => {
                        const val = e.target.value;
                        const selected = units.find((u) => u.id === val);
                        if (selected) {
                          setValue("unit", selected.abbreviation);
                        }
                      }}
                    >
                      <option value="">Select unit</option>
                      {units.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name} ({u.abbreviation})
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="space-y-1">
                  <Label htmlFor="gstRate">GST Rate (%)</Label>
                  <Input
                    id="gstRate"
                    type="number"
                    placeholder="18"
                    className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono"
                    {...register("gstRate")}
                  />
                </div>
              </div>

              {/* Physical Product Inventory specs */}
              {watchItemType === "PRODUCT" && (
                <div className="border-t border-zinc-200 pt-3 space-y-3">
                  <h4 className="text-xs font-bold text-[#0B0A16] uppercase tracking-wider">Inventory settings</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <Label htmlFor="currentStock">Current Stock</Label>
                      <Input
                        id="currentStock"
                        type="number"
                        placeholder="100"
                        disabled={!!selectedItem}
                        className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono"
                        {...register("currentStock")}
                      />
                    </div>

                    <div className="space-y-1">
                      <Label htmlFor="lowStockAlert">Low Stock Threshold</Label>
                      <Input
                        id="lowStockAlert"
                        type="number"
                        placeholder="10"
                        className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono"
                        {...register("lowStockAlert")}
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="weight">Weight (grams / kg)</Label>
                    <Input
                      id="weight"
                      type="number"
                      step="0.001"
                      placeholder="1.25"
                      className="border-zinc-200 focus-visible:ring-zinc-950 rounded-xl font-mono"
                      {...register("weight")}
                    />
                  </div>
                </div>
              )}

              <DialogFooter className="pt-4 border-t border-zinc-200">
                <Button 
                  type="button" 
                  variant="ghost" 
                  className="rounded-xl border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                  onClick={() => handleCreateOpenChange(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl flex items-center gap-1.5 font-bold h-10 px-5"
                  disabled={isCreating || isUpdating}
                >
                  {(isCreating || isUpdating) && <Loader2 className="h-4 w-4 animate-spin" />}
                  {selectedItem ? "Save Changes" : "Save Item"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-zinc-100 text-zinc-900 flex items-center justify-center shrink-0">
            <Boxes className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 font-medium">Total Items</span>
            <span className="text-xl font-bold text-[#0B0A16] font-mono">{totalItemsCount}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
            <Package className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 font-medium">Products</span>
            <span className="text-xl font-bold text-[#0B0A16] font-mono">{productCount}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-zinc-100 text-zinc-800 flex items-center justify-center shrink-0">
            <Server className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 font-medium">Services</span>
            <span className="text-xl font-bold text-[#0B0A16] font-mono">{serviceCount}</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-zinc-200 shadow-sm flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-zinc-400 font-medium">Low Stock Alerts</span>
            <span className="text-xl font-bold text-[#0B0A16] font-mono">{lowStockCount}</span>
          </div>
        </div>
      </div>

      {/* Control panel (Search & filters) */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 bg-white border border-zinc-200 p-4 rounded-2xl shadow-sm">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute inset-y-0 left-0 pl-3 flex items-center h-full text-zinc-400 pointer-events-none w-5" />
          <Input
            type="text"
            placeholder="Search items by name or ITM code..."
            className="pl-10 h-10 border-zinc-200 focus-visible:ring-zinc-950 rounded-xl"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* ItemType filter buttons */}
          <div className="flex border border-zinc-200 bg-zinc-50 rounded-xl p-0.5">
            <button
              onClick={() => setFilterItemType(undefined)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterItemType === undefined
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              All
            </button>
            <button
              onClick={() => setFilterItemType("PRODUCT")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterItemType === "PRODUCT"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Products
            </button>
            <button
              onClick={() => setFilterItemType("SERVICE")}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                filterItemType === "SERVICE"
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-900"
              }`}
            >
              Services
            </button>
          </div>

          {/* Category selection */}
          <select
            className="h-10 border border-zinc-200 focus:border-zinc-500 rounded-xl px-3 bg-white text-xs font-semibold text-zinc-700 min-w-[140px]"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {uniqueCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {/* Low Stock button */}
          <Button
            variant={filterLowStock ? "default" : "outline"}
            className={filterLowStock 
              ? "bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl gap-2 h-10 font-bold"
              : "text-zinc-500 border-zinc-200 hover:bg-zinc-50 rounded-xl gap-2 h-10 font-semibold"
            }
            onClick={() => setFilterLowStock(!filterLowStock)}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Low Stock Only
          </Button>
        </div>
      </div>

      {/* Table Catalog */}
      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
        {isLoading ? (
          <div className="flex items-center justify-center py-24 flex-col gap-2">
            <Loader2 className="h-8 w-8 animate-spin text-[#7C3AED]" />
            <span className="text-sm font-semibold text-[#0B0A16]">Loading catalog...</span>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Boxes className="h-16 w-16 text-zinc-200 mb-2" />
            <span className="text-base font-bold text-[#0B0A16]">No Catalog Items Found</span>
            <p className="text-sm text-zinc-400 mt-1 max-w-xs">
              Ensure you have registered inventory items matching search parameters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-zinc-500">
              <thead>
                <tr className="border-b border-zinc-100 text-xs text-zinc-400 uppercase font-semibold">
                  <th className="py-3 px-6">Code</th>
                  <th className="py-3 px-6">Name</th>
                  <th className="py-3 px-6">Type</th>
                  <th className="py-3 px-6">Category</th>
                  <th className="py-3 px-6">Prices (₹)</th>
                  <th className="py-3 px-6">Stock Status</th>
                  <th className="py-3 px-6">GST / HSN</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => {
                  const isLowStock = item.itemType === "PRODUCT" && item.currentStock <= item.lowStockAlert;
                  const isSharedItem = item.productItems && item.productItems.length >= 2;
                  
                  return (
                    <tr key={item.id} className="border-b border-zinc-50 hover:bg-zinc-50/50 transition-colors">
                      {/* Code */}
                      <td className="py-4 px-6 font-mono font-bold text-[#0B0A16]">
                        <Link href={`/items/${item.id}`} className="hover:text-zinc-900 hover:underline">
                          {item.itemCode}
                        </Link>
                      </td>

                      {/* Name */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col">
                          <Link href={`/items/${item.id}`} className="text-sm font-bold text-[#0B0A16] hover:text-zinc-900 hover:underline">
                            {item.name}
                          </Link>
                          {item.description && (
                            <span className="text-[10px] text-zinc-400 truncate max-w-xs">{item.description}</span>
                          )}
                        </div>
                      </td>

                      {/* Type */}
                      <td className="py-4 px-6">
                        {item.itemType === "PRODUCT" ? (
                          <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 border shadow-none hover:bg-indigo-50 font-bold text-[9px] px-2 py-0 rounded-full">
                            Product
                          </Badge>
                        ) : (
                          <Badge className="bg-sky-50 text-sky-700 border-sky-200 border shadow-none hover:bg-sky-50 font-bold text-[9px] px-2 py-0 rounded-full">
                            Service
                          </Badge>
                        )}
                      </td>

                      {/* Category */}
                      <td className="py-4 px-6 font-medium text-zinc-600">
                        {item.category || <span className="text-zinc-300">—</span>}
                      </td>

                      {/* Prices */}
                      <td className="py-4 px-6">
                        <div className="flex flex-col text-xs text-zinc-500 font-semibold gap-0.5">
                          <div>
                            <span className="text-zinc-400 font-medium">Sale:</span>{" "}
                            <span className="text-[#0B0A16] font-bold">₹{item.salePrice.toLocaleString("en-IN")}</span>
                            {item.discountOnSale ? <span className="text-emerald-600 font-black ml-1">-{item.discountOnSale}%</span> : null}
                          </div>
                          {item.purchasePrice !== undefined && item.purchasePrice !== null && (
                            <div>
                              <span className="text-zinc-400 font-medium">Purchase:</span>{" "}
                              <span>₹{item.purchasePrice.toLocaleString("en-IN")}</span>
                            </div>
                          )}
                          {item.wholesalePrice !== undefined && item.wholesalePrice !== null && (
                            <div>
                              <span className="text-zinc-400 font-medium">Wholesale:</span>{" "}
                              <span>₹{item.wholesalePrice.toLocaleString("en-IN")}</span>
                            </div>
                          )}
                        </div>
                      </td>

                      {/* Stock Status */}
                      <td className="py-4 px-6">
                        {item.itemType === "PRODUCT" ? (
                          <div className="flex items-center gap-1.5">
                            {isLowStock ? (
                              <Badge className="bg-red-50 text-red-700 border-red-200 border shadow-none hover:bg-red-50 font-bold flex items-center gap-1 text-[10px] rounded-full">
                                <AlertTriangle className="h-3 w-3" />
                                Low ({item.currentStock} {item.unit})
                              </Badge>
                            ) : (
                              <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 border shadow-none hover:bg-emerald-50 font-bold text-[10px] rounded-full">
                                Ok ({item.currentStock} {item.unit})
                              </Badge>
                            )}
                          </div>
                        ) : (
                          <span className="text-zinc-300 italic text-xs">—</span>
                        )}
                      </td>

                      {/* GST / HSN */}
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1">
                          <Badge variant="outline" className="text-zinc-500 font-medium text-[10px] rounded-full border-zinc-200">
                            GST {item.gstRate}%
                          </Badge>
                          {item.hsnCode && (
                            <Badge variant="outline" className="text-zinc-400 font-mono text-[9px] font-semibold rounded-full border-zinc-200">
                              HSN {item.hsnCode}
                            </Badge>
                          )}
                          {isSharedItem && (
                            <Badge className="bg-indigo-50 text-indigo-700 border-indigo-200 border shadow-none hover:bg-indigo-50 font-bold flex items-center gap-0.5 text-[10px] rounded-full">
                              <Share2 className="h-2.5 w-2.5" />
                              Shared
                            </Badge>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-zinc-400 hover:text-zinc-900 h-8 w-8 rounded-xl"
                            onClick={() => handleEditClick(item)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-zinc-400 hover:text-red-600 h-8 w-8 rounded-xl"
                            onClick={() => handleDelete(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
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
  );
}
