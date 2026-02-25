import Groq from "groq-sdk";
import { PrismaClient } from "../../generated/prisma/client.js";

const prisma = new PrismaClient();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function explainResult(
  userPrompt: string,
  rawData: any
) {
  let processedData = rawData;
  let metrics = "";

  // 🔹 Product ma'lumotlarini boyitish
  if (
    Array.isArray(rawData) &&
    rawData.length > 0 &&
    rawData[0]?.productId
  ) {
    const productIds = rawData.map((d: any) => d.productId);

    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      select: {
        id: true,
        name: true,
        category: true,
        brand: true,
      },
    });

    const productMap = new Map(
      products.map(p => [p.id, p])
    );

    processedData = rawData.map((item: any) => ({
      productName:
        productMap.get(item.productId)?.name ?? "Unknown",
      category:
        productMap.get(item.productId)?.category,
      brand:
        productMap.get(item.productId)?.brand,
      quantitySold:
        item._sum?.quantity ?? 0,
      revenue:
        item._sum?.total ?? undefined,
    }));
  }

  // 🔹 Metrics hisoblash
  if (Array.isArray(processedData)) {
    let totalQty = 0;
    let totalRevenue = 0;

    processedData.forEach((item: any) => {
      if (typeof item.quantitySold === "number") {
        totalQty += item.quantitySold;
      }
      if (typeof item.revenue === "number") {
        totalRevenue += item.revenue;
      }
    });

    if (totalQty > 0 || totalRevenue > 0) {
      metrics = `
SUMMARY:
- Total units sold: ${totalQty}
- Total revenue: $${totalRevenue.toFixed(2)}
`;
    }
  }

  const dataPreview = JSON.stringify(
    processedData,
    null,
    2
  ).slice(0, 3000);

  // 🔹 Groq API chaqiruvi
  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      {
        role: "system",
        content: `
You are a senior business analyst.

IMPORTANT:
- Data already contains human-readable product names
- NEVER mention product IDs
- Refer to products ONLY by productName
- Answer in clear professional English
- If data is empty just say: "No data available for this question"

FORMAT:
1. Direct answer
2. 2–3 key insights
3. 1 actionable recommendation
        `,
      },
      {
        role: "user",
        content: `
QUESTION:
${userPrompt}

DATA:
${dataPreview}

${metrics}
        `,
      },
    ],
    temperature: 0.4,
  });

  return completion.choices[0]?.message?.content ?? "";
}
