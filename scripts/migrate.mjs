#!/usr/bin/env node

/**
 * Database Migration Script
 * Initializes all database tables
 */

import User from "../models/User.model.mjs";
import Order from "../models/Order.model.mjs";
import Customer from "../models/Customer.model.mjs";
import DashOverview from "../models/DashOverview.model.mjs";

console.log("🚀 Starting database migration...");

try {
  // Initialize all models (this creates tables)
  User.sync();
  Order.sync();
  Customer.sync();
  DashOverview.sync();

  console.log("✅ Database migration completed successfully!");
  console.log("📊 Tables created:");
  console.log("  - users");
  console.log("  - orders");
  console.log("  - customers");
  console.log("  - dash_overview");

} catch (error) {
  console.error("❌ Migration failed:", error.message);
  process.exit(1);
}