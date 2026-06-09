import prisma from "@/config/db";
import { generateProductCode } from "@/utils/idGenerator";

export const getAll = async (businessId: string, filters?: { search?: string; category?: string }) => {
  return prisma.product.findMany({
    where: {
      businessId,
      ...(filters?.search
        ? { name: { contains: filters.search, mode: "insensitive" } }
        : {}),
      ...(filters?.category ? { category: filters.category } : {}),
    },
    include: {
      productItems: {
        include: { item: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getById = async (id: string, businessId: string) => {
  return prisma.product.findFirst({
    where: { id, businessId },
    include: {
      productItems: {
        include: { item: true },
      },
    },
  });
};

export const create = async (
  businessId: string,
  data: { name: string; description?: string; category?: string }
) => {
  const productCode = await generateProductCode(businessId);
  return prisma.product.create({
    data: { businessId, productCode, ...data },
    include: { productItems: { include: { item: true } } },
  });
};

export const update = async (id: string, businessId: string, data: any) => {
  return prisma.product.updateMany({ where: { id, businessId }, data });
};

export const remove = async (id: string, businessId: string) => {
  return prisma.product.deleteMany({ where: { id, businessId } });
};

export const addItem = async (productId: string, itemId: string, businessId: string) => {
  // Verify product belongs to business
  const product = await prisma.product.findFirst({ where: { id: productId, businessId } });
  if (!product) throw new Error("Product not found");

  // Create the link
  const pi = await prisma.productItem.create({
    data: { productId, itemId },
    include: { item: true },
  });

  // Check if item is now shared across 2+ products
  const linkCount = await prisma.productItem.count({ where: { itemId } });
  if (linkCount >= 2) {
    await prisma.productItem.updateMany({ where: { itemId }, data: { isShared: true } });
  }

  return pi;
};

export const removeItem = async (productId: string, itemId: string, businessId: string) => {
  const product = await prisma.product.findFirst({ where: { id: productId, businessId } });
  if (!product) throw new Error("Product not found");

  await prisma.productItem.deleteMany({ where: { productId, itemId } });

  // Recalculate shared status
  const linkCount = await prisma.productItem.count({ where: { itemId } });
  if (linkCount < 2) {
    await prisma.productItem.updateMany({ where: { itemId }, data: { isShared: false } });
  }
};

export const applyDeduction = async (
  productId: string,
  businessId: string,
  amount: number,
  reason?: string,
  itemIds?: string[]
) => {
  const product = await prisma.product.findFirst({
    where: { id: productId, businessId },
    include: { productItems: { include: { item: true } } },
  });
  if (!product) throw new Error("Product not found");

  const targetItems = itemIds
    ? product.productItems.filter((pi) => itemIds.includes(pi.itemId))
    : product.productItems;

  // RULE 5: Apply full deduction amount per item independently
  const deductions = await Promise.all(
    targetItems.map((pi) =>
      prisma.priceAdjustment.create({
        data: {
          itemId: pi.itemId,
          productId,
          amount,
          reason: reason ?? "Product-level deduction",
          type: "DEDUCTION",
        },
      })
    )
  );

  return deductions;
};
