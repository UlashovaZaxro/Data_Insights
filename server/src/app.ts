import express from "express";
import "dotenv/config";
import askRoute from "./routes/ask.route.js";
import cors from "cors";

const app = express();

app.use(cors());

app.use(express.json());
app.use("/ask", askRoute);

export default app;
