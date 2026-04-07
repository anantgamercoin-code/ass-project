#!/usr/bin/env node

/**
 * Database Seeding Script
 * Populates database with initial data
 */

import bcrypt from "bcrypt";
import User from "../models/User.model.mjs";
import Customer from "../models/Customer.model.mjs";
import Order from "../models/Order.model.mjs";
import DashOverview from "../models/DashOverview.model.mjs";

console.log("🌱 Starting database seeding...");

async function seedDatabase() {
  try {
    // Check if already seeded
    const existingAdmin = User.findOne({ where: { username: "admin" } });
    if (existingAdmin) {
      console.log("✅ Database already seeded. Skipping...");
      return;
    }

    // Create default admin user
    const adminPassword = await bcrypt.hash("admin123", 10);
    const adminUser = User.create({
      email: "admin@ordermanagement.com",
      username: "admin",
      password: adminPassword,
    });

    console.log("👤 Created admin user:", adminUser.username);

    // Create sample customers
    const customers = [
      {
        mobile: "+1234567890",
        email: "john@example.com",
        username: "john_doe",
        password: "hashedpassword1",
        total_orders: 1,
        spending: 2500.00,
        last_ordered_at: new Date().toISOString(),
      },
      {
        mobile: "+1234567891",
        email: "jane@example.com",
        username: "jane_smith",
        password: "hashedpassword2",
        total_orders: 1,
        spending: 1800.00,
        last_ordered_at: new Date().toISOString(),
      },
      {
        mobile: "+1234567892",
        email: "bob@example.com",
        username: "bob_johnson",
        password: "hashedpassword3",
        total_orders: 1,
        spending: 800.00,
        last_ordered_at: new Date().toISOString(),
      },
    ];

    for (const customer of customers) {
      Customer.create(customer);
    }

    console.log(`👥 Created ${customers.length} sample customers`);

    // Create sample orders
    const orders = [
      {
        order_id: "ORD001",
        customer_mobile: "+1234567890",
        description: "Website development project",
        status: "Completed",
        payment_mode: "UPI",
        payment_status: "Paid",
        amount: 2500.00,
        priority: "High",
        note: "Client requested rush delivery",
        items: JSON.stringify([
          { name: "Web Development", quantity: 1, price: 2500 }
        ]),
        ordered_at: new Date().toISOString(),
      },
      {
        order_id: "ORD002",
        customer_mobile: "+1234567891",
        description: "Mobile app design",
        status: "Pending",
        payment_mode: "Card",
        payment_status: "Unpaid",
        amount: 1800.00,
        priority: "Normal",
        note: "Waiting for client approval",
        items: JSON.stringify([
          { name: "UI/UX Design", quantity: 1, price: 1800 }
        ]),
        ordered_at: new Date().toISOString(),
      },
      {
        order_id: "ORD003",
        customer_mobile: "+1234567892",
        description: "SEO optimization service",
        status: "In Progress",
        payment_mode: "Cash",
        payment_status: "Paid",
        amount: 800.00,
        priority: "Normal",
        note: "Monthly SEO package",
        items: JSON.stringify([
          { name: "SEO Optimization", quantity: 1, price: 800 }
        ]),
        ordered_at: new Date().toISOString(),
      },
    ];

    for (const order of orders) {
      Order.create(order);
    }

    console.log(`📦 Created ${orders.length} sample orders`);

    // Initialize dashboard overview
    const overview = DashOverview.create({
      id: 0, // Fixed ID for singleton
      total_orders: orders.length,
      total_revenue: orders.reduce((sum, order) => sum + order.amount, 0),
      pending_orders: orders.filter(o => o.status === "Pending").length,
      completed_orders: orders.filter(o => o.status === "Completed").length,
    });

    console.log("📊 Initialized dashboard overview");

    console.log("✅ Database seeding completed successfully!");
    console.log("\n📋 Summary:");
    console.log(`  - Admin user: ${adminUser.username} / admin123`);
    console.log(`  - Customers: ${customers.length}`);
    console.log(`  - Orders: ${orders.length}`);
    console.log(`  - Total revenue: $${overview.total_revenue}`);

  } catch (error) {
    console.error("❌ Seeding failed:", error.message);
    process.exit(1);
  }
}

seedDatabase();