import prisma from "@/config/db";
import { generateItemCode } from "@/utils/idGenerator";

export interface CreateItemPayload {
  itemType?: "PRODUCT" | "SERVICE";
  name: string;
  description?: string;
  category?: string;
  unitId?: string;
  unit?: string;
  salePrice: number;
  purchasePrice?: number;
  wholesalePrice?: number;
  discountOnSale?: number;
  weight?: number;
  gstRate?: number;
  hsnCode?: string;
  imageUrl?: string;
  currentStock?: number;
  lowStockAlert?: number;
}

export const getAll = async (
  businessId: string,
  filters?: {
    search?: string;
    lowStock?: boolean;
    itemType?: "PRODUCT" | "SERVICE";
    category?: string;
  }
) => {
  const items = await prisma.item.findMany({
    where: {
      businessId,
      ...(filters?.search
        ? {
            OR: [
              { name: { contains: filters.search, mode: "insensitive" } },
              { itemCode: { contains: filters.search, mode: "insensitive" } },
              { hsnCode: { contains: filters.search, mode: "insensitive" } },
            ],
          }
        : {}),
      ...(filters?.itemType ? { itemType: filters.itemType } : {}),
      ...(filters?.category ? { category: filters.category } : {}),
    },
    include: {
      unitMaster: true,
      productItems: {
        include: { product: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  if (filters?.lowStock) {
    return items.filter((item) => item.currentStock <= item.lowStockAlert);
  }
  return items;
};

export const getById = async (id: string, businessId: string) => {
  return prisma.item.findFirst({
    where: { id, businessId },
    include: {
      unitMaster: true,
      productItems: {
        include: { product: true },
      },
      priceAdjustments: {
        orderBy: { appliedAt: "desc" },
      },
    },
  });
};

export const create = async (businessId: string, data: CreateItemPayload) => {
  const itemCode = await generateItemCode(businessId);
  const {
    itemType = "PRODUCT",
    salePrice,
    purchasePrice,
    wholesalePrice,
    discountOnSale = 0,
    unit = "pcs",
    unitId,
    ...rest
  } = data;

  return prisma.item.create({
    data: {
      businessId,
      itemCode,
      itemType,
      salePrice,
      purchasePrice,
      wholesalePrice,
      discountOnSale,
      unit,
      unitId,
      ...rest,
    },
    include: { unitMaster: true },
  });
};

export const update = async (
  id: string,
  businessId: string,
  data: Partial<CreateItemPayload>
) => {
  return prisma.item.updateMany({ where: { id, businessId }, data });
};

export const remove = async (id: string, businessId: string) => {
  const lineItems = await prisma.invoiceLineItem.count({ where: { itemId: id } });
  if (lineItems > 0) {
    throw new Error("Cannot delete — item is referenced by invoices");
  }
  return prisma.item.deleteMany({ where: { id, businessId } });
};

export const adjustStock = async (
  id: string,
  businessId: string,
  delta: number,
  reason?: string
) => {
  const item = await prisma.item.findFirst({ where: { id, businessId } });
  if (!item) throw new Error("Item not found");

  const newStock = Math.max(0, item.currentStock + delta);
  return prisma.item.update({
    where: { id },
    data: { currentStock: newStock },
  });
};

export const getAdjustments = async (itemId: string, businessId: string) => {
  const item = await prisma.item.findFirst({ where: { id: itemId, businessId } });
  if (!item) throw new Error("Item not found");

  return prisma.priceAdjustment.findMany({
    where: { itemId },
    orderBy: { appliedAt: "desc" },
  });
};

// Get all unique categories used by items in this business
export const getCategories = async (businessId: string) => {
  const items = await prisma.item.findMany({
    where: { businessId, category: { not: null } },
    select: { category: true },
    distinct: ["category"],
  });
  return items.map((i) => i.category).filter(Boolean) as string[];
};
