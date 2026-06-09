export type AccountType = "BANK" | "CASH" | "UPI" | "WALLET";
export type TxnType = "CREDIT" | "DEBIT" | "TRANSFER";

export interface BankAccount {
  id: string;
  businessId: string;
  accountName: string;
  accountType: AccountType;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  upiId?: string;
  openingBalance: number;
  currentBalance: number;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { transactions: number };
}

export interface BankTransaction {
  id: string;
  businessId: string;
  accountId: string;
  type: TxnType;
  amount: number;
  description?: string;
  reference?: string;
  txnDate: string;
  invoiceId?: string;
  expenseId?: string;
  reconciled: boolean;
  createdAt: string;
  invoice?: { invoiceNumber: string; type: string };
  expense?: { expenseCode: string; category: string };
}

export interface BankSummary {
  accounts: Pick<BankAccount, "accountName" | "accountType" | "currentBalance" | "isDefault">[];
  totalBalance: number;
  cashBalance: number;
  bankBalance: number;
}

export interface CreateAccountPayload {
  accountName: string;
  accountType: AccountType;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  upiId?: string;
  openingBalance?: number;
  isDefault?: boolean;
}

export interface CreateTransactionPayload {
  accountId: string;
  type: TxnType;
  amount: number;
  description?: string;
  reference?: string;
  txnDate?: string;
  invoiceId?: string;
  expenseId?: string;
}
