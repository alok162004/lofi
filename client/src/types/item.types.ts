export interface Unit {
  id: string;
  businessId: string;
  name: string; // "Pieces", "Kilogram", etc.
  abbreviation: string; // "pcs", "kg", etc.
  createdAt: string;
}

export interface Item {
  id: string;
  businessId: string;
  itemCode: string; // ITM-0001
  itemType: "PRODUCT" | "SERVICE";
  name: string;
  description?: string;
  category?: string;
  unitId?: string;
  unit: string; // kept for backward compatibility (e.g. default abbreviation)
  unitMaster?: Unit;
  salePrice: number; // replacing basePrice
  purchasePrice?: number;
  wholesalePrice?: number;
  discountOnSale?: number;
  weight?: number; // manually entered (g or kg)
  gstRate: number;
  hsnCode?: string;
  imageUrl?: string;
  currentStock: number;
  lowStockAlert: number;
  createdAt: string;
  updatedAt: string;
  isShared?: boolean; // derived from ProductItem
  productNames?: string[];
  productItems?: any[];
}

export interface PriceAdjustment {
  id: string;
  itemId: string;
  productId: string;
  amount: number; // FULL amount per item — never split
  reason?: string;
  type: "DEDUCTION" | "ADDITION";
  appliedAt: string;
}

export interface CreateItemPayload {
  itemType?: "PRODUCT" | "SERVICE";
  name: string;
  description?: string;
  category?: string;
  unitId?: string;
  unit?: string;
  salePrice: number; // replacing basePrice
  purchasePrice?: number;
  wholesalePrice?: number;
  discountOnSale?: number;
  weight?: number;
  gstRate?: number;
  hsnCode?: string;
  imageUrl?: string;
  currentStock?: number;
  lowStockAlert?: number;
}

export interface UpdateItemPayload extends Partial<CreateItemPayload> {}
