import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import expenseRoutes from "./routes/expenses.js";
import clientRoutes from "./routes/clients.js";
import projectRoutes from "./routes/projects.js";
import invoiceRoutes from "./routes/invoices.js";
import hostingRoutes from "./routes/hosting.js";
import quotationRoutes from "./routes/quotations.js";
import settingsRoutes from "./routes/settings.js";

dotenv.config();

const app = express();

// Allowed frontends. Extra origins can be added on Render with the
// CORS_ORIGINS environment variable (comma separated), for example
// CORS_ORIGINS=https://admin.pegal.in,https://www.pegal.in
const allowedOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "https://pegal-web-admin-page.vercel.app",
  ...(process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

// Vercel preview / branch deployments (pegal-web-admin-page-xxxx.vercel.app)
const vercelPreview = /^https:\/\/pegal-web-admin-page[a-z0-9-]*\.vercel\.app$/;

app.use(
  cors({
    origin(origin, callback) {
      // No Origin header: server-to-server calls, curl, health checks
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin) || vercelPreview.test(origin)) {
        return callback(null, true);
      }

      console.warn("CORS blocked origin:", origin);
      return callback(null, false);
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "10mb" }));

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "PEGALWEB API is running",
  });
});

// Quick check: open <backend-url>/api/health in the browser.
app.get("/api/health", (req, res) => {
  const dbReady = mongoose.connection.readyState === 1;

  res.status(dbReady ? 200 : 503).json({
    success: dbReady,
    server: "up",
    database: dbReady ? "connected" : "not connected",
  });
});

// While MongoDB is not connected, answer with a clear message instead of
// letting every request hang for 10 seconds and then fail.
app.use("/api", (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database is not connected. Please try again in a moment.",
    });
  }
  next();
});

app.use("/api/expenses", expenseRoutes);
app.use("/api/clients", clientRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/hosting", hostingRoutes);
app.use("/api/quotations", quotationRoutes);
app.use("/api/settings", settingsRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Last-resort error handler so an unexpected error returns JSON, not a crash
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: err.message || "Server error" });
});

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled rejection:", reason);
});

const PORT = process.env.PORT || 5000;

// Start listening first, then connect to the database
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  connectDB();
});
