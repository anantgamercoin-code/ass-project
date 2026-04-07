import BaseModel from "../services/db-orm/baseModel.mjs";

/**
 * ----------------------------------------
 * 📊 DASHBOARD OVERVIEW MODEL
 * ----------------------------------------
 */

/**
 * Represents aggregated dashboard statistics.
 * Designed as a singleton table (usually one row).
 *
 * @class DashOverview
 * @extends BaseModel
 */
export default class DashOverview extends BaseModel {
  /**
   * Database table name
   * @type {string}
   */
  static table = "dash_overview";

  /**
   * Table schema definition
   *
   * @type {Record<string, string>}
   */
  static schema = {
    id: "INTEGER PRIMARY KEY AUTOINCREMENT",

    total_orders: "INTEGER",
    completed_orders: "INTEGER",
    pending_orders: "INTEGER",

    new_customers: "INTEGER",

    today_revenue: "REAL",
  };

  /**
   * ----------------------------------------
   * OPTIONAL HELPERS (NON-BREAKING)
   * ----------------------------------------
   */

  /**
   * Safely fetch dashboard stats
   *
   * @param {number} id
   * @returns {object|null}
   */
  static safeFindById(id) {
    try {
      if (id === undefined || id === null) return null;

      return this.findByPk(id);
    } catch (error) {
      console.error("[DASH MODEL][FIND ERROR]", error.message);
      return null;
    }
  }

  /**
   * Safely create stats row
   *
   * @param {object} data
   * @returns {object|null}
   */
  static safeCreate(data) {
    try {
      return this.create(data);
    } catch (error) {
      console.error("[DASH MODEL][CREATE ERROR]", {
        data,
        message: error.message,
      });
      return null;
    }
  }

  /**
   * Increment a numeric field safely
   *
   * @param {number} id
   * @param {string} field
   * @param {number} [value=1]
   * @returns {object|null}
   *
   * @example
   * DashOverview.incrementField(1, "total_orders", 1);
   */
  static incrementField(id, field, value = 1) {
    try {
      if (!id || !field) return null;

      return this.update(
        {
          [field]: this.raw(`${field} + ${value}`),
        },
        { where: { id } },
      );
    } catch (error) {
      console.error("[DASH MODEL][INCREMENT ERROR]", {
        field,
        value,
        message: error.message,
      });
      return null;
    }
  }

  /**
   * Reset today's metrics (useful for cron jobs)
   *
   * @param {number} id
   * @returns {object|null}
   */
  static resetTodayStats(id) {
    try {
      if (!id) return null;

      return this.update(
        {
          today_revenue: 0,
          new_customers: 0,
        },
        { where: { id } },
      );
    } catch (error) {
      console.error("[DASH MODEL][RESET ERROR]", error.message);
      return null;
    }
  }

  /**
   * Safe update wrapper (prevents crashes)
   *
   * @param {object} data
   * @param {object} where
   * @returns {object|null}
   */
  static safeUpdate(data, where) {
    try {
      return this.update(data, { where });
    } catch (error) {
      console.error("[DASH MODEL][UPDATE ERROR]", {
        data,
        where,
        message: error.message,
      });
      return null;
    }
  }
}
