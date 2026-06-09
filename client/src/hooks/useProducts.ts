import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import type { Item } from "@/hooks/useItems";

export interface ProductItem {
  id: string;
  productId: string;
  itemId: string;
  isShared: boolean;
  addedAt: string;
  item: Item;
}

export interface Product {
  id: string;
  businessId: string;
  productCode: string;
  name: string;
  description?: string;
  category?: string;
  createdAt: string;
  updatedAt: string;
  productItems?: ProductItem[];
}

export const useProducts = () => {
  const queryClient = useQueryClient();

  const getProducts = (filters?: { search?: string; category?: string }) => {
    return useQuery({
      queryKey: ["products", filters],
      queryFn: async () => {
        const params = new URLSearchParams();
        if (filters?.search) params.append("search", filters.search);
        if (filters?.category) params.append("category", filters.category);
        const res = await api.get(`/products?${params.toString()}`);
        return res.data.data as Product[];
      },
    });
  };

  const getProductQuery = (id: string) => {
    return useQuery({
      queryKey: ["product", id],
      queryFn: async () => {
        const res = await api.get(`/products/${id}`);
        return res.data.data as Product;
      },
      enabled: !!id,
    });
  };

  const createProductMutation = useMutation({
    mutationFn: async (payload: Partial<Product>) => {
      const res = await api.post("/products", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product bundle created successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create product.");
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Product> & { id: string }) => {
      const res = await api.put(`/products/${id}`, payload);
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["product", variables.id] });
      toast.success("Product details updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update product.");
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/products/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product removed from catalog.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove product.");
    },
  });

  const addItemToProductMutation = useMutation({
    mutationFn: async ({ productId, itemId }: { productId: string; itemId: string }) => {
      const res = await api.post(`/products/${productId}/items`, { itemId });
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Item linked to product!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to link item.");
    },
  });

  const removeItemFromProductMutation = useMutation({
    mutationFn: async ({ productId, itemId }: { productId: string; itemId: string }) => {
      const res = await api.delete(`/products/${productId}/items/${itemId}`);
      return res.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Item removed from product.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove item from product.");
    },
  });

  const applyDeductionMutation = useMutation({
    mutationFn: async ({ productId, itemIds, amount, reason }: { productId: string; itemIds?: string[]; amount: number; reason?: string }) => {
      const res = await api.post(`/products/${productId}/deductions`, { itemIds, amount, reason });
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["product", variables.productId] });
      queryClient.invalidateQueries({ queryKey: ["adjustments"] });
      toast.success("Price deduction applied successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to apply deduction.");
    },
  });

  return {
    getProducts,
    getProduct: getProductQuery,
    createProduct: createProductMutation.mutateAsync,
    isCreating: createProductMutation.isPending,
    updateProduct: updateProductMutation.mutateAsync,
    isUpdating: updateProductMutation.isPending,
    deleteProduct: deleteProductMutation.mutateAsync,
    isDeleting: deleteProductMutation.isPending,
    addItemToProduct: addItemToProductMutation.mutateAsync,
    // aliases used by products/[id]/page.tsx
    addItem: addItemToProductMutation.mutateAsync,
    isAddingItem: addItemToProductMutation.isPending,
    removeItemFromProduct: removeItemFromProductMutation.mutateAsync,
    removeItem: removeItemFromProductMutation.mutateAsync,
    isRemovingItem: removeItemFromProductMutation.isPending,
    applyDeduction: applyDeductionMutation.mutateAsync,
    isApplyingDeduction: applyDeductionMutation.isPending,
  };
};
