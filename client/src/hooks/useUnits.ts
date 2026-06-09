import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";
import { Unit } from "@/types/item.types";

export const useUnits = () => {
  const queryClient = useQueryClient();

  const unitsQuery = useQuery({
    queryKey: ["units"],
    queryFn: async () => {
      const res = await api.get("/units");
      return res.data.data as Unit[];
    },
  });

  const createUnitMutation = useMutation({
    mutationFn: async (payload: { name: string; abbreviation: string }) => {
      const res = await api.post("/units", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["units"] });
      toast.success("Unit created successfully!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create unit.");
    },
  });

  return {
    units: unitsQuery.data ?? [],
    isLoading: unitsQuery.isLoading,
    isError: unitsQuery.isError,
    createUnit: createUnitMutation.mutateAsync,
    isCreating: createUnitMutation.isPending,
  };
};
