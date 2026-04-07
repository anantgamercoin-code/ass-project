import { test } from "node:test";
import assert from "node:assert";
import bcrypt from "bcrypt";
import User from "../models/User.model.mjs";
import { checkDbConnection } from "../connection/db.mjs";

/**
 * Test suite for the Order Management Backend
 */

// Test database connection
test("Database connection should be healthy", () => {
  const isHealthy = checkDbConnection();
  assert.strictEqual(isHealthy, true, "Database should be connected");
});

// Test User model
test("User model should create and find users", async () => {
  // Use unique identifiers for test isolation
  const uniqueId = Date.now();
  const testUsername = `testuser_${uniqueId}`;
  const testEmail = `test_${uniqueId}@example.com`;

  // Create test user
  const plainPassword = "testpassword123";
  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  const userData = {
    email: testEmail,
    username: testUsername,
    password: hashedPassword,
  };

  const createdUser = User.create(userData);
  assert.ok(createdUser, "User should be created");
  assert.strictEqual(createdUser.username, testUsername, "Username should match");
  assert.strictEqual(createdUser.email, testEmail, "Email should match");

  // Find user
  const foundUser = User.findOne({ where: { username: testUsername } });
  assert.ok(foundUser, "User should be found");
  assert.strictEqual(foundUser.email, testEmail, "Email should match");

  // Verify password
  const isPasswordValid = await bcrypt.compare(plainPassword, foundUser.password);
  assert.strictEqual(isPasswordValid, true, "Password should be valid");

  // Clean up
  User.destroy({ where: { id: createdUser.id } });
});

test("User model should handle duplicate usernames", () => {
  const uniqueId = Date.now();
  const testUsername = `dupuser_${uniqueId}`;
  const userData = {
    email: `dup1_${uniqueId}@example.com`,
    username: testUsername,
    password: "hashedpassword",
  };

  // Create first user
  const user1 = User.create(userData);
  assert.ok(user1, "First user should be created");

  // Try to create duplicate username (this should fail)
  const duplicateData = {
    email: `dup2_${uniqueId}@example.com`,
    username: testUsername, // Same username
    password: "hashedpassword2",
  };

  try {
    User.create(duplicateData);
    assert.fail("Should have thrown unique constraint error");
  } catch (error) {
    assert.strictEqual(error.code, "SQLITE_CONSTRAINT_UNIQUE", "Should throw unique constraint error");
  }

  // Clean up
  User.destroy({ where: { id: user1.id } });
});

console.log("✅ All tests completed!");