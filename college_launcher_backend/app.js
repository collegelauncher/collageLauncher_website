const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { FRONTEND_URL, BASE_URL } = require("./src/config/env");

// Import routes
const routes = require("./src/routes/index");

// Initialize app
const app = express();

// Trust reverse proxy headers (for Nginx / Cloudflare / Hostinger)
app.set("trust proxy", 1);

// Security middleware
app.use(helmet());
// Build the allowed origins list dynamically
const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:3000", // Next.js dev server
  "http://localhost:3001",
  "https://collegelauncher.in",
  "https://www.collegelauncher.in",
  "https://dashboard.collegelauncher.in",
  "https://peru-lapwing-652741.hostingersite.com"
];

// Render production env should set FRONTEND_URL to the Vercel URL.
// Fall back to localhost in development if FRONTEND_URL is not set.
function getAllowedOrigins() {
  const productionAllowed = FRONTEND_URL ? [FRONTEND_URL] : [];

  return [...DEFAULT_ALLOWED_ORIGINS, ...productionAllowed];
}

const allowedOrigins = getAllowedOrigins();

// ── CORS ──────────────────────────────────────────────────────────────────
// origin validator: allows exact matches + Vercel dynamic preview deploy URLs + Collegelauncher domains
function corsOriginValidator(origin, callback) {
  // Allow requests with no origin (e.g. curl, server-to-server)
  if (!origin) return callback(null, true);

  // Exact match against the allowlist
  if (allowedOrigins.includes(origin)) return callback(null, true);

  // Allow any Vercel production or preview deploy under *.vercel.app
  // Covers: my-app.vercel.app, dev-branch-my-app.vercel.app, etc.
  if (/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)) {
    return callback(null, true);
  }

  // Allow collegelauncher.in and all subdomains (including www.collegelauncher.in)
  if (/^https:\/\/(?:[a-z0-9-]+\.)?collegelauncher\.in$/.test(origin)) {
    return callback(null, true);
  }

  const corsError = new Error(`Not allowed by CORS: ${origin}`);
  corsError.statusCode = 403;
  callback(corsError, false);
}

app.use(
  cors({
    origin: corsOriginValidator,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
    preflightContinue: false,
    optionsSuccessStatus: 204,
  }),
);
app.use(morgan(process.env.NODE_ENV === "development" ? "dev" : "combined"));

// Body parsing
// Razorpay webhook requires raw body for signature verification
app.use("/api/payments/webhook", express.raw({ type: "application/json" }));
app.use("/api/payment/webhook", express.raw({ type: "application/json" }));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting — stricter for auth, generous for API
const authLimiter = rateLimit({
  windowMs: 10 * 1000, // 10 seconds
  max: 10, // 10 attempts per 10 seconds for auth routes
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again in 10 seconds.",
  },
});

const apiLimiter = rateLimit({
  windowMs: 10 * 1000, // 10 seconds
  max: 500, // 500 requests per 10 seconds for general API (dashboard-friendly)
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip rate limiting for Razorpay webhook endpoints
    const path = req.originalUrl.split('?')[0];
    return path === "/api/payments/webhook" || path === "/api/payment/webhook";
  },
  message: {
    success: false,
    message: "Rate limit exceeded. Please slow down.",
  },
});

// Serve local uploads folder for file access
const path = require("path");
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Health check endpoint
app.get("/health", (req, res) => {
  const response = {
    success: true,
    status: "ok",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  };
  res.json(response);
});

// Mount API routes — auth limiter applies to auth, generous limit to all other API
app.use("/api/auth", authLimiter);
app.use("/api", apiLimiter);
app.use("/api", routes);

// 404 handler
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.status = 404;
  next(error);
});

// Global error handler
app.use(require("./src/middleware/error.middleware"));

module.exports = app;
