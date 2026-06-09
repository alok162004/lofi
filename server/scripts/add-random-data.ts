import "dotenv/config";
import prisma from "../src/config/db";
import { generateProductCode, generateItemCode, generateCustomerCode, generateSupplierCode } from "../src/utils/idGenerator";

async function main() {
  console.log("🚀 Starting data generation...");

  // 1. Find the first business
  const business = await prisma.business.findFirst();
  if (!business) {
    console.error("❌ No business found in the database. Please register a business first.");
    process.exit(1);
  }
  const businessId = business.id;
  console.log(`\n✅ Found active business: "${business.name}" (${business.email})`);

  // 2. Generate items
  console.log("\n📦 Generating 10 premium items...");
  const itemsData = [
    { name: "Premium Saffron (1g)", unit: "pcs", basePrice: 350, weight: 0.001, gstRate: 5, description: "Handpicked premium Kashmiri saffron threads." },
    { name: "Organic Cardamom (100g)", unit: "pcs", basePrice: 280, weight: 0.1, gstRate: 5, description: "Aromatic green cardamom pods from Kerala." },
    { name: "Basmati Rice Super (5kg)", unit: "pcs", basePrice: 750, weight: 5, gstRate: 5, description: "Aged long-grain basmati rice." },
    { name: "Pure Mustard Oil (1L)", unit: "pcs", basePrice: 195, weight: 0.91, gstRate: 5, description: "Cold-pressed kachi ghani mustard oil." },
    { name: "Whole Cashews (250g)", unit: "pcs", basePrice: 320, weight: 0.25, gstRate: 5, description: "Premium quality crunchy cashews." },
    { name: "Himalayan Pink Salt (1kg)", unit: "pcs", basePrice: 120, weight: 1, gstRate: 5, description: "Natural, mineral-rich pink salt." },
    { name: "Almond Kernels (500g)", unit: "pcs", basePrice: 480, weight: 0.5, gstRate: 5, description: "High-protein, sweet California almonds." },
    { name: "Green Tea Leaves (250g)", unit: "pcs", basePrice: 220, weight: 0.25, gstRate: 5, description: "Pure green tea rich in antioxidants." },
    { name: "Raw Wild Honey (500g)", unit: "pcs", basePrice: 380, weight: 0.5, gstRate: 5, description: "Unprocessed organic honey." },
    { name: "Cloves Spice Pack (50g)", unit: "pcs", basePrice: 95, weight: 0.05, gstRate: 5, description: "Selected whole cloves with rich aroma." },
  ];

  const createdItems = [];
  for (const item of itemsData) {
    const itemCode = await generateItemCode(businessId);
    // Add some random current stock (e.g. 5 to 100) and standard low stock alert (e.g. 10)
    const currentStock = Math.floor(Math.random() * 95) + 5;
    const created = await prisma.item.create({
      data: {
        businessId,
        itemCode,
        currentStock,
        lowStockAlert: 10,
        ...item
      }
    });
    console.log(`  + Created Item [${itemCode}]: ${item.name}`);
    createdItems.push(created);
  }

  // 3. Generate products
  console.log("\n🏷️ Generating 3 product bundles...");
  const productsData = [
    {
      name: "Gourmet Spice Gift Box",
      category: "Gift Boxes",
      description: "An exquisite collection of handpicked premium spices including Cardamom, Saffron, and Cloves.",
      itemNames: ["Premium Saffron (1g)", "Organic Cardamom (100g)", "Cloves Spice Pack (50g)"]
    },
    {
      name: "Daily Essentials Basket",
      category: "Groceries",
      description: "Standard bundle containing premium Basmati Rice, Mustard Oil, and Pink Salt.",
      itemNames: ["Basmati Rice Super (5kg)", "Pure Mustard Oil (1L)", "Himalayan Pink Salt (1kg)"]
    },
    {
      name: "Healthy Dry Fruit Duo",
      category: "Dry Fruits",
      description: "Premium quality crunchy Almonds and Cashews packed with nutrients.",
      itemNames: ["Whole Cashews (250g)", "Almond Kernels (500g)"]
    }
  ];

  for (const prod of productsData) {
    const productCode = await generateProductCode(businessId);
    const createdProd = await prisma.product.create({
      data: {
        businessId,
        productCode,
        name: prod.name,
        category: prod.category,
        description: prod.description
      }
    });
    console.log(`  + Created Product [${productCode}]: ${prod.name}`);

    // Link items to this product
    for (const itemName of prod.itemNames) {
      const matchedItem = createdItems.find(it => it.name === itemName);
      if (matchedItem) {
        await prisma.productItem.create({
          data: {
            productId: createdProd.id,
            itemId: matchedItem.id
          }
        });
        console.log(`    - Linked Item: ${itemName}`);
      }
    }
  }

  // 4. Generate parties
  console.log("\n👥 Generating 2 parties...");
  const partiesData = [
    {
      name: "Aarav Sharma",
      companyName: "Sharma Kirana Store",
      email: "aarav.sharma@gmail.com",
      phone: "+91 98765 43210",
      type: "CUSTOMER" as const,
      address: "Sector 15, Vashi",
      state: "Maharashtra",
      openingBalance: 12500
    },
    {
      name: "Pooja Gupta",
      companyName: "Gupta Agro Wholesalers",
      email: "pooja@guptaagro.com",
      phone: "+91 87654 32109",
      type: "SUPPLIER" as const,
      address: "Market Yard, Pune",
      state: "Maharashtra",
      openingBalance: -35000
    }
  ];

  for (const party of partiesData) {
    const partyCode = party.type === "SUPPLIER" 
      ? await generateSupplierCode(businessId)
      : await generateCustomerCode(businessId);

    const createdParty = await prisma.party.create({
      data: {
        businessId,
        partyCode,
        ...party
      }
    });
    console.log(`  + Created Party [${partyCode}]: ${party.name} (${party.type})`);
  }

  console.log("\n🎉 Successfully added 3 products, 10 items, and 2 parties!");
  process.exit(0);
}

main().catch(err => {
  console.error("❌ Fatal error during generation:", err);
  process.exit(1);
});
