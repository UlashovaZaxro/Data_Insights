import { Request, Response } from "express";
import { PrismaClient } from "../../generated/prisma/client.js";
import { generatePrismaQuery } from "../services/query.service.js";
import { explainResult } from "../services/analysis.service.js";
import { ollamaChat } from "../lib/ollama.js";

const prisma = new PrismaClient();

const ALLOWED_MODELS = ["product", "sale"];
const ALLOWED_OPS = ["findMany", "groupBy", "aggregate", "count"];

export const askController = async (req: Request, res: Response) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "Prompt required" });
    }

    const prismaQuery = await generatePrismaQuery(prompt);

    if (prismaQuery?.error === "Question not related to database") {
      return res.json({
        source: "system",
        answer:
          "I can only answer questions based on the data available in your database.\n\n" +
          "Please ask about:\n" +
          "- product sales\n" +
          "- revenue or profit\n" +
          "- top-selling products\n" +
          "- sales performance by category or time\n\n" +
          "Your question was not related to database analytics."
      });
    }


    if (
      !ALLOWED_MODELS.includes(prismaQuery.model) ||
      !ALLOWED_OPS.includes(prismaQuery.operation)
    ) {
      throw new Error("Invalid Prisma query");
    }

    const data = await (prisma as any)[prismaQuery.model][
      prismaQuery.operation
    ](prismaQuery.args);

    const answer = await explainResult(prompt, data);

    return res.json({
      source: "database",
      answer,
    });
  } catch (err: any) {
    console.error("❌ Ask error:", err);
    res.status(500).json({ error: err.message });
  }
};
