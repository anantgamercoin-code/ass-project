import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import http from "http";
import express from "express";
import session from "express-session";
import { Server } from "socket.io";
import winston from "winston";
import authRoutes from "./routes/auth.routes.mjs";
import { checkDbConnection } from "./connection/db.mjs";

// Load environment variables
dotenv.config();

/**
 * ----------------------------------------
 * 🌍 ENVIRONMENT CONFIGURATION
 * ----------------------------------------
 */
const env = process.env;
const PORT = parseInt(env.PORT) || 2000;
const CLIENT_URL = env.CLIENT_URL || "https://ass-project-5niqqjyui-anants-projects-e5a59ebe.vercel.app";
const SESSION_SECRET = env.SESSION_SECRET || "super-secret-key";
const NODE_ENV = env.NODE_ENV || "development";
const LOG_LEVEL = env.LOG_LEVEL || "info";

/**
 * ----------------------------------------
 * 📝 LOGGER SETUP
 * ----------------------------------------
 */
const logger = winston.createLogger({
  level: LOG_LEVEL,
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: "order-management-api" },
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    }),
    new winston.transports.File({ filename: "logs/error.log", level: "error" }),
    new winston.transports.File({ filename: "logs/combined.log" })
  ]
});

/**
 * ----------------------------------------
 * 🚀 EXPRESS APPLICATION
 * ----------------------------------------
 */
const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);

/**
 * Security Middleware
 */
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

/**
 * Rate Limiting
 */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: {
    ok: false,
    message: "Too many requests from this IP, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(limiter);

// Auth routes have stricter limits
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 auth attempts per windowMs
  message: {
    ok: false,
    message: "Too many authentication attempts, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

/**
 * CORS Configuration
 */
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

/**
 * Body Parsing Middleware
 */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

/**
 * Session Configuration
 */
app.use(
  session({
    name: "sid",
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: NODE_ENV === "production",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 1000 * 60 * 60 * 24, // 1 day
    },
  })
);

/**
 * ----------------------------------------
 * 🏥 HEALTH CHECK ENDPOINT
 * ----------------------------------------
 */
app.get("/health", (req, res) => {
  const dbHealthy = checkDbConnection();

  if (!dbHealthy) {
    logger.error("Health check failed: Database connection issue");
    return res.status(503).json({
      status: "unhealthy",
      timestamp: new Date().toISOString(),
      services: {
        database: false,
        server: true
      }
    });
  }

  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    services: {
      database: true,
      server: true
    }
  });
});

/**
 * ----------------------------------------
 * 📦 API ROUTES
 * ----------------------------------------
 */
app.use("/api/auth", authLimiter, authRoutes);

/**
 * ----------------------------------------
 * ❌ 404 HANDLER
 * ----------------------------------------
 */
app.use((req, res) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get("User-Agent")
  });

  res.status(404).json({
    ok: false,
    message: "Route not found",
    path: req.path,
    method: req.method
  });
});

/**
 * ----------------------------------------
 * 🚨 GLOBAL ERROR HANDLER
 * ----------------------------------------
 */
app.use((err, req, res, _next) => {
  logger.error("Global error handler triggered", {
    error: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    ip: req.ip,
    userId: req.user?.id
  });

  // Don't leak error details in production
  const isDevelopment = NODE_ENV === "development";
  const errorResponse = {
    ok: false,
    message: isDevelopment ? err.message : "Internal Server Error",
    ...(isDevelopment && { stack: err.stack })
  };

  res.status(err.status || 500).json(errorResponse);
});

/**
 * ----------------------------------------
 * 🌐 HTTP + SOCKET.IO SERVER
 * ----------------------------------------
 */
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST"]
  },
  transports: ["websocket", "polling"]
});

/**
 * Socket Authentication Middleware
 */
io.use((socket, _next) => {
  try {
    // For now, allow all connections
    // In production, you might want to validate session/token
    logger.info(`Socket connection attempt from ${socket.handshake.address}`);
    _next();
  } catch (err) {
    logger.error("Socket authentication failed", { error: err.message });
    _next(new Error("Authentication failed"));
  }
});

/**
 * Socket Event Handlers
 */
io.on("connection", (socket) => {
  logger.info(`Client connected: ${socket.id}`, {
    ip: socket.handshake.address
  });

  socket.on("join_dashboard", () => {
    socket.join("dashboard");
    logger.info(`Client ${socket.id} joined dashboard room`);
  });

  socket.on("new_order", (orderData) => {
    try {
      if (!orderData) {
        throw new Error("Invalid order data");
      }

      logger.info("New order received", { orderId: orderData.id, socketId: socket.id });

      // Broadcast to dashboard room
      io.to("dashboard").emit("order_update", orderData);

    } catch (err) {
      logger.error("Socket new_order error", {
        error: err.message,
        socketId: socket.id
      });
      socket.emit("error", { message: "Failed to process order" });
    }
  });

  socket.on("disconnect", (reason) => {
    logger.info(`Client disconnected: ${socket.id}`, { reason });
  });

  socket.on("error", (error) => {
    logger.error(`Socket error for ${socket.id}`, { error: error.message });
  });
});

/**
 * ----------------------------------------
 * 🧠 PROCESS-LEVEL ERROR HANDLING
 * ----------------------------------------
 */
process.on("uncaughtException", (err) => {
  logger.error("Uncaught Exception", {
    error: err.message,
    stack: err.stack
  });
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection", {
    reason: reason?.message || reason,
    promise
  });
  process.exit(1);
});

/**
 * Graceful Shutdown
 */
const gracefulShutdown = (signal) => {
  logger.info(`Received ${signal}, shutting down gracefully...`);

  server.close((err) => {
    if (err) {
      logger.error("Error during server shutdown", { error: err.message });
      process.exit(1);
    }

    logger.info("Server closed successfully");
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    logger.error("Forced shutdown after timeout");
    process.exit(1);
  }, 10000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

/**
 * ----------------------------------------
 * 🟢 START SERVER
 * ----------------------------------------
 */
server.listen(PORT, () => {
  logger.info(`🚀 Server running on http://localhost:${PORT}`, {
    environment: NODE_ENV,
    port: PORT,
    clientUrl: CLIENT_URL
  });
});
