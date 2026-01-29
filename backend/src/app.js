// backend/src/app.js
const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");
const errorMiddleware = require("./middleware/error.middleware");

const app = express();

// Basic middleware
app.use(
  cors({
    origin: ["http://localhost:5500", "http://127.0.0.1:5500"], // adjust if your frontend runs elsewhere
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// Static files (optional: if you serve frontend from Express)
app.use(express.static(path.join(__dirname, "..", "..", "public")));

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/notices", require("./routes/notices.routes"));
app.use("/api/projects", require("./routes/projects.routes"));
app.use("/api/placements", require("./routes/placements.routes"));
app.use("/api/quiz", require("./routes/quiz.routes"));

// Simple health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res, next) => {
  res.status(404).json({ message: "Route not found" });
});

// Error handler
app.use(errorMiddleware);

module.exports = app;
