import { openai } from "../lib/openai.js";
import { extractJson } from "../utils/extractJson.js";

export const OPENAI_QUERY_PROMPT = `
Generate Prisma queries as JSON only.

SCHEMA:
Product: id, name, brand, category, buyPrice, sellPrice, createdAt
Sale: id, productId, quantity, total, soldAt
Relations: Sale.product, Product.sales

OUTPUT FORMAT:
{"model": "product"|"sale", "operation": "findMany"|"groupBy"|"aggregate"|"count", "args": {}}
If the user question is NOT related to the database
(e.g. greetings, opinions, explanations, general questions),
return EXACTLY this JSON and nothing else:
{

  "error": "Question not related to database"
}
RULES:
- groupBy.by: scalar fields only (e.g. "productId")
- No relations in groupBy.by
- No select in groupBy/aggregate
- aggregate: _sum, _avg, _count, _min, _max only
- Profit queries: model "sale", operation "findMany", include product
- No date filters unless specific date given

EXAMPLES:
"total revenue" → {"model":"sale","operation":"aggregate","args":{"_sum":{"total":true}}}
"top 5 products" → {"model":"sale","operation":"groupBy","args":{"by":["productId"],"_sum":{"quantity":true},"orderBy":{"_sum":{"quantity":"desc"}},"take":5}}
"what is weather?" → {"error": "Question not related to database"}
`;


export async function generatePrismaQuery(userPrompt: string) {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0,
      messages: [
        { role: "system", content: OPENAI_QUERY_PROMPT },
        { role: "user", content: userPrompt },
      ],
    });
  
    const text = completion.choices[0].message.content!;
    return extractJson(text);
  }

