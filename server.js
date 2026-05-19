// ============================================
// Express Server - Main Entry Point
// Task Management Application
// ============================================

const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

// Import route modules
const authRoutes = require("./routes/auth");
const taskRoutes = require("./routes/tasks");

// Import database connection (runs connection test)
const { pool } = require("./db");

const app = express();
const PORT = process.env.PORT || 3000;

// ============================================
// Middleware
// ============================================

// Enable Cross-Origin Resource Sharing
// In production, restrict the origin to your frontend domain
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  })
);

// Parse JSON request bodies
app.use(express.json());

// Parse URL-encoded request bodies (for form submissions)
app.use(express.urlencoded({ extended: true }));

// Serve static files from the "public" directory
app.use(express.static(path.join(__dirname, "public")));

// ============================================
// API Routes
// ============================================

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Authentication routes
app.use("/api", authRoutes);

// Task routes (protected by auth middleware)
app.use("/api/tasks", taskRoutes);

// ============================================
// Serve Frontend Pages
// ============================================

// Root route serves index.html (login/register page)
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Dashboard route (clients handle auth, but we serve the page)
app.get("/dashboard", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "dashboard.html"));
});

// ============================================
// 404 Handler - Catch-all for undefined routes
// ============================================
app.use((req, res) => {
  if (req.path.startsWith("/api")) {
    // API 404
    res.status(404).json({ error: "API endpoint not found." });
  } else {
    // Non-API routes go to index.html (SPA fallback)
    res.sendFile(path.join(__dirname, "public", "index.html"));
  }
});

// ============================================
// Global Error Handler
// ============================================
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err.stack);
  res.status(500).json({ error: "Internal server error." });
});

// ============================================
// Start the Server
// ============================================
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`📋 API docs: http://localhost:${PORT}/api/health`);
});

module.exports = app;
