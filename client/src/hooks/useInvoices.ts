import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import { toast } from "sonner";

export interface InvoiceLineItem {
  id?: string;
  productId?: string;
  itemId: string;
  name: string;
  quantity: number;
  unit: string;
  price: number;
  weight?: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  igst: number;
  lineTotal: number;
}

export interface Invoice {
  id: string;
  businessId: string;
  invoiceNumber: string;
  partyId: string;
  userBusinessId: string;
  type: "SALE" | "PURCHASE" | "CREDIT_NOTE" | "DEBIT_NOTE";
  status: "DRAFT" | "SENT" | "PAID" | "PARTIALLY_PAID" | "OVERDUE" | "CANCELLED";
  invoiceDate: string;
  dueDate?: string;
  subtotal: number;
  totalDiscount: number;
  totalGst: number;
  grandTotal: number;
  notes?: string;
  pdfUrl?: string;
  createdAt: string;
  updatedAt: string;
  party?: any;
  userBusiness?: any;
  lineItems?: InvoiceLineItem[];
}

export const useInvoices = () => {
  const queryClient = useQueryClient();

  const getInvoicesQuery = (filters?: { status?: string; type?: string }) => {
    return useQuery({
      queryKey: ["invoices", filters],
      queryFn: async () => {
        const params = new URLSearchParams();
        if (filters?.status) params.append("status", filters.status);
        if (filters?.type) params.append("type", filters.type);

        const res = await api.get(`/invoices?${params.toString()}`);
        return res.data.data as Invoice[];
      },
    });
  };

  const getInvoiceQuery = (id: string) => {
    return useQuery({
      queryKey: ["invoice", id],
      queryFn: async () => {
        const res = await api.get(`/invoices/${id}`);
        return res.data.data as Invoice;
      },
      enabled: !!id,
    });
  };

  const createInvoiceMutation = useMutation({
    mutationFn: async (payload: Partial<Invoice>) => {
      const res = await api.post("/invoices", payload);
      return res.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["items"] }); // Invalidate stock levels
      toast.success("Invoice successfully created!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to create invoice.");
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: Invoice["status"] }) => {
      const res = await api.patch(`/invoices/${id}/status`, { status });
      return res.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
      queryClient.invalidateQueries({ queryKey: ["invoice", variables.id] });
      toast.success(`Invoice status updated to ${variables.status}.`);
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to update status.");
    },
  });

  const generatePdfMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.post(`/invoices/${id}/pdf`);
      return res.data.data;
    },
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: ["invoice", id] });
      toast.success("Branded PDF Invoice successfully compiled!");
    },
    onError: (err: any) => {
      toast.error(err.response?.data?.message || "Failed to compile PDF Invoice.");
    },
  });

  return {
    getInvoices: getInvoicesQuery,
    getInvoice: getInvoiceQuery,
    createInvoice: createInvoiceMutation.mutateAsync,
    isCreating: createInvoiceMutation.isPending,
    updateStatus: updateStatusMutation.mutateAsync,
    isUpdatingStatus: updateStatusMutation.isPending,
    generatePdf: generatePdfMutation.mutateAsync,
    isGeneratingPdf: generatePdfMutation.isPending,
  };
};
