import prisma from "@/config/db";
import { generateExpenseCode } from "@/utils/idGenerator";

export interface CreateExpensePayload {
  amount: number;
  category: string;
  description?: string;
  expenseDate?: string;
  paymentMode?: string;
  reference?: string;
}

export const getAll = async (businessId: string, filters?: { category?: string; from?: string; to?: string }) => {
  const where: any = { businessId };
  if (filters?.category) where.category = filters.category;
  if (filters?.from || filters?.to) {
    where.expenseDate = {};
    if (filters.from) where.expenseDate.gte = new Date(filters.from);
    if (filters.to) { const end = new Date(filters.to); end.setHours(23, 59, 59); where.expenseDate.lte = end; }
  }
  return prisma.expense.findMany({ where, orderBy: { expenseDate: "desc" } });
};

export const getById = async (id: string, businessId: string) => {
  return prisma.expense.findFirst({ where: { id, businessId } });
};

export const create = async (businessId: string, data: CreateExpensePayload) => {
  const expenseCode = await generateExpenseCode(businessId);
  return prisma.expense.create({
    data: {
      businessId,
      expenseCode,
      amount: data.amount,
      category: data.category,
      description: data.description,
      expenseDate: data.expenseDate ? new Date(data.expenseDate) : new Date(),
      paymentMode: data.paymentMode || "CASH",
      reference: data.reference,
    },
  });
};

export const update = async (id: string, businessId: string, data: Partial<CreateExpensePayload>) => {
  return prisma.expense.updateMany({ where: { id, businessId }, data });
};

export const remove = async (id: string, businessId: string) => {
  return prisma.expense.deleteMany({ where: { id, businessId } });
};

export const getSummary = async (businessId: string) => {
  const expenses = await prisma.expense.groupBy({
    by: ["category"],
    where: { businessId },
    _sum: { amount: true },
    _count: { id: true },
    orderBy: { _sum: { amount: "desc" } },
  });
  const total = expenses.reduce((s, e) => s + (e._sum.amount || 0), 0);
  return {
    total,
    byCategory: expenses.map((e) => ({
      category: e.category,
      total: e._sum.amount || 0,
      count: e._count.id,
    })),
  };
};
