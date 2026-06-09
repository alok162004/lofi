import prisma from "@/config/db";

/**
 * Generates a padded sequential code like PRD-0001
 * Queries the DB for the latest code and increments
 */
async function getNextCode(
  prefix: string,
  businessId: string,
  model: "product" | "item" | "party"
): Promise<string> {
  let lastCode: string | null = null;

  if (model === "product") {
    const last = await prisma.product.findFirst({
      where: { businessId },
      orderBy: { productCode: "desc" },
      select: { productCode: true },
    });
    lastCode = last?.productCode ?? null;
  } else if (model === "item") {
    const last = await prisma.item.findFirst({
      where: { businessId },
      orderBy: { itemCode: "desc" },
      select: { itemCode: true },
    });
    lastCode = last?.itemCode ?? null;
  } else if (model === "party") {
    const last = await prisma.party.findFirst({
      where: { businessId },
      orderBy: { partyCode: "desc" },
      select: { partyCode: true },
    });
    lastCode = last?.partyCode ?? null;
  }

  if (!lastCode) {
    return `${prefix}-0001`;
  }

  const numPart = parseInt(lastCode.split("-")[1], 10);
  const next = numPart + 1;
  return `${prefix}-${String(next).padStart(4, "0")}`;
}

export const generateProductCode = (businessId: string) =>
  getNextCode("PRD", businessId, "product");

export const generateItemCode = (businessId: string) =>
  getNextCode("ITM", businessId, "item");

export const generateCustomerCode = (businessId: string) =>
  getNextCode("CUS", businessId, "party");

export const generateSupplierCode = (businessId: string) =>
  getNextCode("SUP", businessId, "party");

export const generateInvoiceNumber = (year: number, sequence: number): string => {
  return `INV-${year}-${String(sequence).padStart(4, "0")}`;
};

export const generateExpenseCode = async (businessId: string): Promise<string> => {
  const last = await prisma.expense.findFirst({
    where: { businessId },
    orderBy: { expenseCode: "desc" },
    select: { expenseCode: true },
  });
  if (!last?.expenseCode) return "EXP-0001";
  const num = parseInt(last.expenseCode.split("-")[1], 10);
  return `EXP-${String(num + 1).padStart(4, "0")}`;
};
