import prisma from "@/config/db";
import { generateCustomerCode, generateSupplierCode } from "@/utils/idGenerator";

export const getAll = async (businessId: string, type?: string) => {
  return prisma.party.findMany({
    where: {
      businessId,
      ...(type ? { type: type as any } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
};

export const getById = async (id: string, businessId: string) => {
  return prisma.party.findFirst({
    where: { id, businessId },
  });
};

export const create = async (
  businessId: string,
  data: {
    name: string;
    companyName?: string;
    email?: string;
    phone?: string;
    gstNumber?: string;
    type?: "CUSTOMER" | "SUPPLIER" | "BOTH";
    address?: string;
    state?: string;
    openingBalance?: number;
  }
) => {
  const type = data.type || "CUSTOMER";
  const partyCode =
    type === "SUPPLIER"
      ? await generateSupplierCode(businessId)
      : await generateCustomerCode(businessId);

  return prisma.party.create({
    data: { businessId, partyCode, type, ...data },
  });
};

export const update = async (id: string, businessId: string, data: any) => {
  return prisma.party.updateMany({ where: { id, businessId }, data });
};

export const remove = async (id: string, businessId: string) => {
  return prisma.party.deleteMany({ where: { id, businessId } });
};
