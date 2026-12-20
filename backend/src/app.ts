
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import scanRoutes from "./routes/scan.routes.js";

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
    : true,
}));

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/scans", scanRoutes);

export default app;
