import prisma from "@/config/db";

// ─── Unit CRUD ────────────────────────────────────────────────

export const getAll = async (businessId: string) => {
  return prisma.unit.findMany({
    where: { businessId },
    orderBy: { name: "asc" },
  });
};

export const create = async (
  businessId: string,
  data: { name: string; abbreviation: string }
) => {
  return prisma.unit.create({
    data: { businessId, ...data },
  });
};

export const update = async (id: string, businessId: string, data: { name?: string; abbreviation?: string }) => {
  return prisma.unit.updateMany({ where: { id, businessId }, data });
};

export const remove = async (id: string, businessId: string) => {
  // Check if any items use this unit
  const count = await prisma.item.count({ where: { unitId: id, businessId } });
  if (count > 0) {
    throw new Error(`Cannot delete — ${count} item(s) use this unit`);
  }
  return prisma.unit.deleteMany({ where: { id, businessId } });
};

// ─── Default units seeder ─────────────────────────────────────
// Called once on business registration to seed common units
export const seedDefaults = async (businessId: string) => {
  const defaults = [
    { name: "Pieces",   abbreviation: "pcs"  },
    { name: "Kilogram", abbreviation: "kg"   },
    { name: "Gram",     abbreviation: "gm"   },
    { name: "Litre",    abbreviation: "ltr"  },
    { name: "Millilitre", abbreviation: "ml" },
    { name: "Metre",    abbreviation: "mtr"  },
    { name: "Box",      abbreviation: "box"  },
    { name: "Dozen",    abbreviation: "doz"  },
    { name: "Pair",     abbreviation: "pr"   },
    { name: "Set",      abbreviation: "set"  },
    { name: "Bag",      abbreviation: "bag"  },
    { name: "Bottle",   abbreviation: "btl"  },
  ];

  // upsert so we don't duplicate on re-seed
  await Promise.all(
    defaults.map((u) =>
      prisma.unit.upsert({
        where: { businessId_abbreviation: { businessId, abbreviation: u.abbreviation } },
        create: { businessId, ...u },
        update: {},
      })
    )
  );
};
