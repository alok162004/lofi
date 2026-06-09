import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

export interface Party {
  id: string;
  businessId: string;
  partyCode: string;
  name: string;
  companyName?: string;
  email?: string;
  phone?: string;
  gstNumber?: string;
  type: "CUSTOMER" | "SUPPLIER" | "BOTH";
  address?: string;
  state?: string;
  openingBalance: number;
  createdAt: string;
  updatedAt: string;
  invoices?: any[];
}

export const useParties = () => {
  const queryClient = useQueryClient();

  const getPartiesQuery = (type?: "CUSTOMER" | "SUPPLIER" | "BOTH") => {
    return useQuery({
      queryKey: ["parties", type],
      queryFn: async () => {
        const url = type ? `/parties?type=${type}` : "/parties";
        const res = await api.get(url);
        return res.data.data as Party[];
      },
    });
  };

  const getPartyQuery = (id: string) => {
    return useQuery({
      queryKey: ["party", id],
      queryFn: async () => {
        const res = await api.get(`/parties/${id}`);
        return res.data.data as Party;
      },
      enabled: !!id,
    });
  };

  const createPartyMutation = useMutation({
    mutationFn: async (payload: Partial<Party>) => {
      const res = await api.post("/parties", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parties"] });
      toast.success("Party profile successfully registered!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create party.");
    },
  });

  const updatePartyMutation = useMutation({
    mutationFn: async ({ id, ...payload }: Partial<Party> & { id: string }) => {
      const res = await api.put(`/parties/${id}`, payload);
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["parties"] });
      queryClient.invalidateQueries({ queryKey: ["party", variables.id] });
      toast.success("Party profile details updated!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update party details.");
    },
  });

  const deletePartyMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/parties/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["parties"] });
      toast.success("Party profile removed from contacts list.");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to remove party.");
    },
  });

  return {
    getParties: getPartiesQuery,
    getParty: getPartyQuery,
    createParty: createPartyMutation.mutateAsync,
    isCreating: createPartyMutation.isPending,
    updateParty: updatePartyMutation.mutateAsync,
    isUpdating: updatePartyMutation.isPending,
    deleteParty: deletePartyMutation.mutateAsync,
    isDeleting: deletePartyMutation.isPending,
  };
};
