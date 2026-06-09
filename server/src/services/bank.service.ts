import prisma from "@/config/db";

// ─── Bank Account CRUD ────────────────────────────────────────

export const getAllAccounts = async (businessId: string) => {
  return prisma.bankAccount.findMany({
    where: { businessId },
    include: {
      _count: { select: { transactions: true } },
    },
    orderBy: [{ isDefault: "desc" }, { createdAt: "asc" }],
  });
};

export const getAccountById = async (id: string, businessId: string) => {
  return prisma.bankAccount.findFirst({
    where: { id, businessId },
    include: {
      transactions: {
        orderBy: { txnDate: "desc" },
        take: 50,
      },
    },
  });
};

export const createAccount = async (
  businessId: string,
  data: {
    accountName: string;
    accountType: "BANK" | "CASH" | "UPI" | "WALLET";
    bankName?: string;
    accountNumber?: string;
    ifscCode?: string;
    upiId?: string;
    openingBalance?: number;
    isDefault?: boolean;
  }
) => {
  const { openingBalance = 0, isDefault = false, ...rest } = data;

  // If setting as default, unset existing default
  if (isDefault) {
    await prisma.bankAccount.updateMany({
      where: { businessId, isDefault: true },
      data: { isDefault: false },
    });
  }

  return prisma.bankAccount.create({
    data: {
      businessId,
      openingBalance,
      currentBalance: openingBalance,
      isDefault,
      ...rest,
    },
  });
};

export const updateAccount = async (
  id: string,
  businessId: string,
  data: any
) => {
  if (data.isDefault) {
    await prisma.bankAccount.updateMany({
      where: { businessId, isDefault: true },
      data: { isDefault: false },
    });
  }
  return prisma.bankAccount.updateMany({ where: { id, businessId }, data });
};

export const deleteAccount = async (id: string, businessId: string) => {
  const txnCount = await prisma.bankTransaction.count({ where: { accountId: id } });
  if (txnCount > 0) {
    throw new Error(`Cannot delete — account has ${txnCount} transaction(s)`);
  }
  return prisma.bankAccount.deleteMany({ where: { id, businessId } });
};

// ─── Transactions ─────────────────────────────────────────────

export const getTransactions = async (
  accountId: string,
  businessId: string,
  filters?: { from?: string; to?: string; type?: string; page?: number; limit?: number }
) => {
  const page = filters?.page ?? 1;
  const limit = filters?.limit ?? 50;
  const skip = (page - 1) * limit;

  const where: any = { accountId };

  if (filters?.type) where.type = filters.type;
  if (filters?.from || filters?.to) {
    where.txnDate = {};
    if (filters.from) where.txnDate.gte = new Date(filters.from);
    if (filters.to) where.txnDate.lte = new Date(filters.to);
  }

  const [transactions, total] = await Promise.all([
    prisma.bankTransaction.findMany({
      where,
      orderBy: { txnDate: "desc" },
      skip,
      take: limit,
      include: {
        invoice: { select: { invoiceNumber: true, type: true } },
        expense: { select: { expenseCode: true, category: true } },
      },
    }),
    prisma.bankTransaction.count({ where }),
  ]);

  return { transactions, total, page, limit };
};

export const createTransaction = async (
  businessId: string,
  data: {
    accountId: string;
    type: "CREDIT" | "DEBIT" | "TRANSFER";
    amount: number;
    description?: string;
    reference?: string;
    txnDate?: string;
    invoiceId?: string;
    expenseId?: string;
  }
) => {
  // Verify account belongs to business
  const account = await prisma.bankAccount.findFirst({
    where: { id: data.accountId, businessId },
  });
  if (!account) throw new Error("Bank account not found");

  const { txnDate, ...rest } = data;

  const txn = await prisma.bankTransaction.create({
    data: {
      businessId,
      txnDate: txnDate ? new Date(txnDate) : new Date(),
      ...rest,
    },
  });

  // Update account running balance
  const balanceDelta =
    data.type === "CREDIT" ? data.amount : -data.amount;

  await prisma.bankAccount.update({
    where: { id: data.accountId },
    data: { currentBalance: { increment: balanceDelta } },
  });

  return txn;
};

export const transferFunds = async (
  businessId: string,
  fromAccountId: string,
  toAccountId: string,
  amount: number,
  description?: string,
  reference?: string
) => {
  const [from, to] = await Promise.all([
    prisma.bankAccount.findFirst({ where: { id: fromAccountId, businessId } }),
    prisma.bankAccount.findFirst({ where: { id: toAccountId, businessId } }),
  ]);
  if (!from || !to) throw new Error("One or both accounts not found");
  if (from.currentBalance < amount) throw new Error("Insufficient balance");

  return prisma.$transaction(async (tx) => {
    // Debit from source
    await tx.bankTransaction.create({
      data: {
        businessId,
        accountId: fromAccountId,
        type: "DEBIT",
        amount,
        description: description ?? `Transfer to ${to.accountName}`,
        reference,
      },
    });
    await tx.bankAccount.update({
      where: { id: fromAccountId },
      data: { currentBalance: { decrement: amount } },
    });

    // Credit to destination
    await tx.bankTransaction.create({
      data: {
        businessId,
        accountId: toAccountId,
        type: "CREDIT",
        amount,
        description: description ?? `Transfer from ${from.accountName}`,
        reference,
      },
    });
    await tx.bankAccount.update({
      where: { id: toAccountId },
      data: { currentBalance: { increment: amount } },
    });
  });
};

// ─── Summary ──────────────────────────────────────────────────

export const getSummary = async (businessId: string) => {
  const accounts = await prisma.bankAccount.findMany({
    where: { businessId },
    select: { accountName: true, accountType: true, currentBalance: true, isDefault: true },
  });

  const totalBalance = accounts.reduce((s, a) => s + a.currentBalance, 0);
  const cashBalance = accounts
    .filter((a) => a.accountType === "CASH")
    .reduce((s, a) => s + a.currentBalance, 0);
  const bankBalance = accounts
    .filter((a) => a.accountType === "BANK")
    .reduce((s, a) => s + a.currentBalance, 0);

  return { accounts, totalBalance, cashBalance, bankBalance };
};
