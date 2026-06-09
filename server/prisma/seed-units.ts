/**
 * Seed script — run once to add default units for all existing businesses
 * Usage: npx tsx prisma/seed-units.ts
 */
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";
import "dotenv/config";

const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter } as any);

const DEFAULT_UNITS = [
  { name: "Pieces",     abbreviation: "pcs" },
  { name: "Kilogram",   abbreviation: "kg"  },
  { name: "Gram",       abbreviation: "gm"  },
  { name: "Litre",      abbreviation: "ltr" },
  { name: "Millilitre", abbreviation: "ml"  },
  { name: "Metre",      abbreviation: "mtr" },
  { name: "Box",        abbreviation: "box" },
  { name: "Dozen",      abbreviation: "doz" },
  { name: "Pair",       abbreviation: "pr"  },
  { name: "Set",        abbreviation: "set" },
  { name: "Bag",        abbreviation: "bag" },
  { name: "Bottle",     abbreviation: "btl" },
];

async function main() {
  const businesses = await prisma.business.findMany({ select: { id: true, name: true } });
  console.log(`Seeding units for ${businesses.length} businesses...`);

  for (const biz of businesses) {
    await Promise.all(
      DEFAULT_UNITS.map((u) =>
        prisma.unit.upsert({
          where: { businessId_abbreviation: { businessId: biz.id, abbreviation: u.abbreviation } },
          create: { businessId: biz.id, ...u },
          update: {},
        })
      )
    );
    console.log(`  ✔ ${biz.name}`);
  }

  // Also seed a default BusinessSettings for every business
  for (const biz of businesses) {
    await prisma.businessSettings.upsert({
      where: { businessId: biz.id },
      create: { businessId: biz.id },
      update: {},
    });
  }

  console.log("Done!");
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
