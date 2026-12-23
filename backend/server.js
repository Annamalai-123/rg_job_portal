require("dotenv").config();

const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const connectDB = require("./src/config/db");
const authRoutes = require("./src/routes/authRoutes");
const designerRoutes = require("./src/routes/designerRoutes");
const jobRoutes = require("./src/routes/jobRoutes");

const app = express();

// ── CORS ──────────────────────────────────────────────────────────────────────
// Single-link production serves frontend and API from the same origin, so
// cross-origin requests are disabled unless CORS_ORIGIN is explicitly set.
const defaultDevOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : ["http://localhost:5173", "http://127.0.0.1:5173"];

const allowedOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : defaultDevOrigins;

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
  })
);
app.use(express.json());

// ── Health check ─────────────────────────────────────────────────────────────
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Job Portal Backend is running",
  });
});

// ── Auth routes ──────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);

// ── Designer management routes (ADMIN only) ───────────────────────────────────
app.use("/api/designers", designerRoutes);

// ── Job management routes (ADMIN & DESIGNER) ──────────────────────────────────
app.use("/api/jobs", jobRoutes);

// ── Serve built frontend (single-link production deployment) ─────────────────
const frontendDistPath = path.join(__dirname, "../frontend/dist");

if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));

  // Express 5-safe SPA fallback for client-side React Router routes
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) {
      return next();
    }
    return res.sendFile(path.join(frontendDistPath, "index.html"));
  });
} else {
  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "Job Portal Backend is running",
    });
  });
}

// ─────────────────────────────────────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start the Express server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});