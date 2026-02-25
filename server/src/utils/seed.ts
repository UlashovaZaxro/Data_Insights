import { faker } from "@faker-js/faker";
import "dotenv/config";
import { PrismaClient, Category } from "../../generated/prisma/client.js";
const prisma = new PrismaClient();

const brands = {
  PHONE: ["Apple", "Samsung", "Xiaomi", "Oppo"],
  LAPTOP: ["Apple", "Lenovo", "HP", "Asus"],
  TABLET: ["Apple", "Samsung", "Xiaomi"],
  HEADPHONE: ["Sony", "JBL", "Apple"],
  TV: ["LG", "Samsung", "Sony"],
};

async function main() {
  const products = [];

  for (let i = 0; i < 500; i++) {
    const category = faker.helpers.enumValue(Category);
    const brand = faker.helpers.arrayElement(brands[category]);

    const buyPrice = faker.number.int({ min: 100, max: 1000 });
    const sellPrice = buyPrice + faker.number.int({ min: 50, max: 400 });

    const product = await prisma.product.create({
      data: {
        name: faker.commerce.productName(),
        brand,
        category,
        buyPrice,
        sellPrice,
      },
    });

    products.push(product);
  }

  for (let i = 0; i < 4200; i++) {
    const product = faker.helpers.arrayElement(products);
    const quantity = faker.number.int({ min: 1, max: 5 });

    await prisma.sale.create({
      data: {
        productId: product.id,
        quantity,
        total: product.sellPrice * quantity,
        soldAt: faker.date.recent({ days: 60 }),
      },
    });
  }
}

main()
  .then(() => console.log("✅ Database seeded"))
  .catch(console.error)
  .finally(() => prisma.$disconnect());