import "dotenv/config";
import cors from "cors";
import helmet from "helmet";
import http from "http";
import express from "express";
import session from "express-session";
import { Server } from "socket.io";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.mjs";
import sequelize, { checkDbConnection } from "./connection/db.mjs";
import { logger } from "./index.helper.mjs";
import { createDefaultAdmin } from "./controllers/auth.controller.mjs";

/**
 * ----------------------------------------
 * 🌍 ENVIRONMENT CONFIGURATION
 * ----------------------------------------
 */
const env = process.env;
const PORT = parseInt(env.PORT) || 3000;
const CLIENT_URL = env.CLIENT_URL;
const SESSION_SECRET = env.SESSION_SECRET;
const NODE_ENV = env.NODE_ENV;

if (!CLIENT_URL || !SESSION_SECRET) {
  throw new Error("Missing required environment variables");
}

/**
 * ----------------------------------------
 * 🚀 EXPRESS APPLICATION
 * ----------------------------------------
 */
const app = express();

// Trust proxy for rate limiting behind reverse proxy
app.set("trust proxy", 1);

/**
 * Cookie Middleware
 */
app.use(cookieParser());

/**
 * Security Middleware
 */
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", CLIENT_URL],
        styleSrc: ["'self'", "'unsafe-inline'", CLIENT_URL],
        imgSrc: ["'self'", "data:", "https:", CLIENT_URL],
        connectSrc: ["'self'", CLIENT_URL], // IMPORTANT for API + sockets
      },
    },
  }),
);

/**
 * CORS Configuration
 */
app.use(
  cors({
    origin: CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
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
  }),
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
        server: true,
      },
    });
  }

  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    services: {
      database: true,
      server: true,
    },
  });
});

/**
 * ----------------------------------------
 * 📦 API ROUTES
 * ----------------------------------------
 */
app.use("/api/v1/auth", authRoutes);

/**
 * ----------------------------------------
 * ❌ 404 HANDLER
 * ----------------------------------------
 */
app.use((req, res) => {
  logger.warn(`404 - Route not found: ${req.method} ${req.path}`, {
    ip: req.ip,
    userAgent: req.get("User-Agent"),
  });

  res.status(404).json({
    ok: false,
    message: "Route not found",
    path: req.path,
    method: req.method,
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
    userId: req.user?.id,
  });

  // Don't leak error details in production
  const isDevelopment = NODE_ENV === "development";
  const errorResponse = {
    ok: false,
    message: isDevelopment ? err.message : "Internal Server Error",
    ...(isDevelopment && { stack: err.stack }),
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
    methods: ["GET", "POST"],
  },
  transports: ["websocket", "polling"],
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
    ip: socket.handshake.address,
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

      logger.info("New order received", {
        orderId: orderData.id,
        socketId: socket.id,
      });

      // Broadcast to dashboard room
      io.to("dashboard").emit("order_update", orderData);
    } catch (err) {
      logger.error("Socket new_order error", {
        error: err.message,
        socketId: socket.id,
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
    stack: err.stack,
  });
  server.close(() => process.exit(1));
});

process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection", {
    reason: reason?.message || reason,
    promise,
  });
  server.close(() => process.exit(1));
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
    server.close(() => process.exit(1));
  }, 10000);
};

process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

/**
 * ----------------------------------------
 * 🟢 START SERVER
 * ----------------------------------------
 */
server.listen(PORT, async () => {
  await sequelize.authenticate();
  await sequelize.sync({ force: true });
  await createDefaultAdmin();

  logger.info("default admin user ensured");
  logger.info("Database connection established successfully");
  logger.info(`🚀 Server running on http://localhost:${PORT}`, {
    environment: NODE_ENV,
    port: PORT,
    clientUrl: CLIENT_URL,
  });

  console.log(
    `🚀 Server running on http://localhost:${PORT} in ${NODE_ENV} mode`,
  );

  console.log("default admin user ensured");
});
