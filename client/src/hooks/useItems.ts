import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { Item } from "@/types/item.types";
export type { Item };

export const useItems = (filters?: {
  search?: string;
  lowStock?: boolean;
  itemType?: "PRODUCT" | "SERVICE";
  category?: string;
}) => {
  const queryClient = useQueryClient();

  const itemsQuery = useQuery({
    queryKey: ["items", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters?.search) params.append("search", filters.search);
      if (filters?.lowStock) params.append("lowStock", "true");
      if (filters?.itemType) params.append("itemType", filters.itemType);
      if (filters?.category) params.append("category", filters.category);
      const res = await api.get(`/items?${params.toString()}`);
      return res.data.data as Item[];
    },
  });

  const createItemMutation = useMutation({
    mutationFn: async (payload: Partial<Item>) => {
      const res = await api.post("/items", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      toast.success("Item added to catalog successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to add item.");
    },
  });

  const updateItemMutation = useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Item> & { id: string }) => {
      const res = await api.put(`/items/${id}`, payload);
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["item", variables.id] });
      toast.success("Item details updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update item.");
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/items/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      toast.success("Item removed from catalog.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove item.");
    },
  });

  const adjustStockMutation = useMutation({
    mutationFn: async ({ id, delta, reason }: { id: string; delta: number; reason?: string }) => {
      const res = await api.patch(`/items/${id}/stock`, { delta, reason });
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["item", variables.id] });
      toast.success("Stock level updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to adjust stock.");
    },
  });

  return {
    // Items list query
    data: itemsQuery.data ?? [],
    isLoading: itemsQuery.isLoading,
    isError: itemsQuery.isError,

    // Mutations
    createItem: createItemMutation.mutateAsync,
    isCreating: createItemMutation.isPending,
    updateItem: updateItemMutation.mutateAsync,
    isUpdating: updateItemMutation.isPending,
    deleteItem: deleteItemMutation.mutateAsync,
    isDeleting: deleteItemMutation.isPending,
    adjustStock: adjustStockMutation.mutateAsync,
    isAdjusting: adjustStockMutation.isPending,
  };
};

// Separate hook for single item + its adjustments
export const useItem = (id: string) => {
  const queryClient = useQueryClient();

  const itemQuery = useQuery({
    queryKey: ["item", id],
    queryFn: async () => {
      const res = await api.get(`/items/${id}`);
      return res.data.data as Item;
    },
    enabled: !!id,
  });

  const adjustmentsQuery = useQuery({
    queryKey: ["adjustments", id],
    queryFn: async () => {
      const res = await api.get(`/items/${id}/adjustments`);
      return res.data.data as any[];
    },
    enabled: !!id,
  });

  const adjustStockMutation = useMutation({
    mutationFn: async ({ delta, reason }: { delta: number; reason?: string }) => {
      const res = await api.patch(`/items/${id}/stock`, { delta, reason });
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] });
      queryClient.invalidateQueries({ queryKey: ["item", id] });
      queryClient.invalidateQueries({ queryKey: ["adjustments", id] });
      toast.success("Stock level updated successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to adjust stock.");
    },
  });

  return {
    item: itemQuery.data,
    isLoading: itemQuery.isLoading,
    adjustments: adjustmentsQuery.data ?? [],
    isLoadingAdjustments: adjustmentsQuery.isLoading,
    adjustStock: adjustStockMutation.mutateAsync,
    isAdjusting: adjustStockMutation.isPending,
  };
};
