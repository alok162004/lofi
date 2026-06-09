export interface Product {
  id: string;
  businessId: string;
  productCode: string; // PRD-0001
  name: string;
  description?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
  productItems?: ProductItem[];
}

export interface ProductItem {
  id: string;
  productId: string;
  itemId: string;
  isShared: boolean;
  addedAt: string;
}

export interface CreateProductPayload {
  name: string;
  description?: string;
  category?: string;
}

export interface UpdateProductPayload extends Partial<CreateProductPayload> {}
