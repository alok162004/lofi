import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import type {
  BankAccount,
  BankSummary,
  BankTransaction,
  CreateAccountPayload,
  CreateTransactionPayload,
} from "@/types/bank.types";

const KEYS = {
  accounts: ["bank-accounts"] as const,
  summary: ["bank-summary"] as const,
  transactions: (accountId: string) => ["bank-transactions", accountId] as const,
};

export function useBankAccounts() {
  const qc = useQueryClient();

  const getAccounts = () =>
    useQuery<BankAccount[]>({
      queryKey: KEYS.accounts,
      queryFn: async () => {
        const res = await api.get("/bank/accounts");
        return res.data.data;
      },
    });

  const getSummary = () =>
    useQuery<BankSummary>({
      queryKey: KEYS.summary,
      queryFn: async () => {
        const res = await api.get("/bank/summary");
        return res.data.data;
      },
    });

  const getTransactions = (accountId: string, params?: object) =>
    useQuery({
      queryKey: KEYS.transactions(accountId),
      queryFn: async () => {
        const res = await api.get(`/bank/accounts/${accountId}/transactions`, { params });
        return res.data.data;
      },
      enabled: !!accountId,
    });

  const createAccount = useMutation({
    mutationFn: (payload: CreateAccountPayload) => api.post("/bank/accounts", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.accounts });
      qc.invalidateQueries({ queryKey: KEYS.summary });
    },
  });

  const updateAccount = useMutation({
    mutationFn: ({ id, ...data }: Partial<BankAccount> & { id: string }) =>
      api.put(`/bank/accounts/${id}`, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.accounts });
      qc.invalidateQueries({ queryKey: KEYS.summary });
    },
  });

  const deleteAccount = useMutation({
    mutationFn: (id: string) => api.delete(`/bank/accounts/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.accounts });
      qc.invalidateQueries({ queryKey: KEYS.summary });
    },
  });

  const createTransaction = useMutation({
    mutationFn: (payload: CreateTransactionPayload) => api.post("/bank/transactions", payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: KEYS.transactions(vars.accountId) });
      qc.invalidateQueries({ queryKey: KEYS.summary });
      qc.invalidateQueries({ queryKey: KEYS.accounts });
    },
  });

  const transfer = useMutation({
    mutationFn: (payload: { fromAccountId: string; toAccountId: string; amount: number; description?: string; reference?: string }) =>
      api.post("/bank/transfer", payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.accounts });
      qc.invalidateQueries({ queryKey: KEYS.summary });
    },
  });

  return {
    getAccounts,
    getSummary,
    getTransactions,
    createAccount,
    updateAccount,
    deleteAccount,
    createTransaction,
    transfer,
  };
}
