
import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import scanRoutes from "./routes/scan.routes.js";

const app = express();

function normalizeOrigin(value: string): string {
  try {
    return new URL(value.trim()).origin;
  } catch {
    return "";
  }
}

// CORS_ORIGIN is the primary variable.
// FRONTEND_URL remains supported for backward compatibility.
const configuredOrigins = (
  process.env.CORS_ORIGIN ||
  process.env.FRONTEND_URL ||
  "http://localhost:5173"
)
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const corsOptions: cors.CorsOptions = {
  origin: (origin, callback) => {
    // Allow requests without an Origin header, such as server-to-server calls.
    if (!origin) {
      return callback(null, true);
    }

    let normalizedOrigin: string;

    try {
      normalizedOrigin = new URL(origin).origin;
    } catch {
      return callback(new Error("Invalid request origin"));
    }

    if (configuredOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new Error("Origin not allowed by CORS"));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  credentials: false,

  optionsSuccessStatus: 204,
};

// CORS must execute before all routes and other middleware.
app.use(cors(corsOptions));

app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/scans", scanRoutes);

export default app;
