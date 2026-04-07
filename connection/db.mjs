import Database from "better-sqlite3";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

/**
 * ----------------------------------------
 * DATABASE INITIALIZATION
 * ----------------------------------------
 */

// Get database path from environment or default
const DATABASE_PATH = process.env.DATABASE_PATH || "./database.db";

// create or open database
const db = new Database(DATABASE_PATH);

// performance tuning (safe for production)
db.pragma("journal_mode = WAL"); // better concurrency
db.pragma("synchronous = NORMAL"); // balance between safety & speed

export default db;

/**
 * ----------------------------------------
 * HEALTH CHECK
 * ----------------------------------------
 */

/**
 * Checks if the database connection is alive.
 * Useful for monitoring, health endpoints, or readiness probes.
 *
 * @returns {boolean} true if DB is reachable, false otherwise
 */
export const checkDbConnection = () => {
  try {
    db.prepare("SELECT 1").get();
    return true;
  } catch (error) {
    console.error("[DB] Connection failed:", error);
    return false;
  }
};

/**
 * ----------------------------------------
 * SAFE QUERY EXECUTION
 * ----------------------------------------
 */

/**
 * Executes a SELECT query safely.
 *
 * @param {string} query - SQL query string
 * @param {Array<any>} [params=[]] - Query parameters
 * @returns {Array<any>} result rows
 * @throws Will throw error if query fails
 *
 * @example
 * const users = safeQuery("SELECT * FROM users WHERE id = ?", [1]);
 */
export const safeQuery = (query, params = []) => {
  try {
    const stmt = db.prepare(query);
    return stmt.all(params);
  } catch (error) {
    console.error("[DB] Query error:", {
      query,
      params,
      message: error.message,
    });
    throw error;
  }
};

/**
 * ----------------------------------------
 * SAFE WRITE EXECUTION
 * ----------------------------------------
 */

/**
 * Executes INSERT / UPDATE / DELETE queries safely.
 *
 * @param {string} query - SQL query string
 * @param {Array<any>} [params=[]] - Query parameters
 * @returns {Database.RunResult} execution result
 *
 * @example
 * runQuery("INSERT INTO users (name) VALUES (?)", ["John"]);
 */
export const runQuery = (query, params = []) => {
  try {
    const stmt = db.prepare(query);
    return stmt.run(params);
  } catch (error) {
    console.error("[DB] Write error:", {
      query,
      params,
      message: error.message,
    });
    throw error;
  }
};

/**
 * ----------------------------------------
 * TRANSACTION HANDLER
 * ----------------------------------------
 */

/**
 * Runs a function inside a database transaction.
 *
 * @param {Function} fn - Function containing DB operations
 * @returns {any} result of the transaction function
 *
 * @example
 * runTransaction(() => {
 *   runQuery("INSERT INTO users (name) VALUES (?)", ["A"]);
 *   runQuery("INSERT INTO users (name) VALUES (?)", ["B"]);
 * });
 */
export const runTransaction = (fn) => {
  const transaction = db.transaction(fn);

  try {
    return transaction();
  } catch (error) {
    console.error("[DB] Transaction failed:", error.message);
    throw error;
  }
};

/**
 * ----------------------------------------
 * GRACEFUL SHUTDOWN
 * ----------------------------------------
 */

/**
 * Closes the database connection safely.
 * Prevents corruption and ensures proper cleanup.
 */
const shutdown = () => {
  try {
    db.close();
    console.log("[DB] Connection closed gracefully.");
  } catch (error) {
    console.error("[DB] Error during shutdown:", error);
  }
};

// Handle application termination signals
process.on("SIGINT", shutdown); // Ctrl + C
process.on("SIGTERM", shutdown); // Docker / system kill

/**
 * ----------------------------------------
 * OPTIONAL DEBUG LOGGING (DEV ONLY)
 * ----------------------------------------
 */

// Enable query logging in development
if (process.env.NODE_ENV === "development") {
  console.log("[DB] Running in development mode");
}
