import DashOverview from "../models/DashOverview.model.mjs";

/**
 * ----------------------------------------
 * CONSTANTS
 * ----------------------------------------
 */

/**
 * Singleton row ID for dashboard stats.
 * Ensures only one record exists.
 * @type {number}
 */
const FIXED_ID = 0;

/**
 * ----------------------------------------
 * GET DASHBOARD STATS
 * ----------------------------------------
 */

/**
 * Fetches dashboard statistics (singleton row).
 * Automatically creates the row if it does not exist.
 *
 * @returns {object} Dashboard stats row
 * @throws {Error} If database operation fails
 *
 * @example
 * const stats = getStat();
 */
export function getStat() {
  try {
    let stat = DashOverview.findByPk(FIXED_ID);

    if (!stat) {
      console.warn("[DASH] Stat not found, creating default row");

      // Auto-create (safe fallback)
      stat = DashOverview.create({ id: FIXED_ID });
    }

    return stat;
  } catch (error) {
    console.error("[DASH][GET ERROR]", {
      message: error.message,
      stack: error.stack,
    });

    throw error; // keep original behavior
  }
}

/**
 * ----------------------------------------
 * UPDATE DASHBOARD STATS
 * ----------------------------------------
 */

/**
 * Updates dashboard statistics (singleton row).
 *
 * @param {object} data - Fields to update
 * @returns {object} Updated dashboard stats
 * @throws {Error} If update fails
 *
 * @example
 * setStat({ totalUsers: 100 });
 */
export function setStat(data) {
  try {
    // 🛡️ Basic input validation (non-breaking)
    if (!data || typeof data !== "object") {
      throw new Error("Invalid data: expected object");
    }

    const result = DashOverview.update(data, {
      where: { id: FIXED_ID },
    });

    // better-sqlite3 returns: { changes, lastInsertRowid }
    if (!result || result.changes === 0) {
      console.warn("[DASH] Update affected 0 rows, attempting recovery");

      // 🛠️ fallback: ensure row exists
      DashOverview.create({ id: FIXED_ID, ...data });
    }

    // Return fresh updated data
    return DashOverview.findByPk(FIXED_ID);
  } catch (error) {
    console.error("[DASH][SET ERROR]", {
      data,
      message: error.message,
      stack: error.stack,
    });

    throw error;
  }
}

/**
 * ----------------------------------------
 * OPTIONAL SAFE WRAPPERS (NON-BREAKING)
 * ----------------------------------------
 */

/**
 * Safe version of getStat (never throws)
 *
 * @returns {object|null}
 */
export function safeGetStat() {
  try {
    return getStat();
  } catch (error) {
    console.error("[DASH][SAFE GET FAILED]", error.message);
    return null;
  }
}

/**
 * Safe version of setStat (never throws)
 *
 * @param {object} data
 * @returns {object|null}
 */
export function safeSetStat(data) {
  try {
    return setStat(data);
  } catch (error) {
    console.error("[DASH][SAFE SET FAILED]", error.message);
    return null;
  }
}
