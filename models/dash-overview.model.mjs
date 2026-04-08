import { DataTypes, Sequelize } from "sequelize";
import sequelize from "../config/db.mjs";

/**
 * ----------------------------------------
 * 📊 DASHBOARD OVERVIEW MODEL (SEQUELIZE)
 * ----------------------------------------
 * Represents aggregated dashboard statistics.
 *
 * ⚠️ Usually a SINGLE ROW table (singleton)
 *
 * @typedef {Object} DashOverviewAttributes
 * @property {number} id
 * @property {number} total_orders
 * @property {number} completed_orders
 * @property {number} pending_orders
 * @property {number} new_customers
 * @property {number} today_revenue
 */
const DashOverview = sequelize.define(
  "DashOverview",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    total_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    completed_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    pending_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    new_customers: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    today_revenue: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },
  },
  {
    tableName: "dash_overview",
    timestamps: false,
  },
);

/**
 * ----------------------------------------
 * 🧠 STATIC HELPERS
 * ----------------------------------------
 */

/**
 * Safely fetch dashboard stats
 * @param {number} id
 * @returns {Promise<Object|null>}
 */
DashOverview.safeFindById = async function (id) {
  try {
    if (id === undefined || id === null) return null;
    return await this.findByPk(id);
  } catch (error) {
    console.error("[DASH MODEL][FIND ERROR]", error.message);
    return null;
  }
};

/**
 * Safely create stats row
 * @param {Object} data
 * @returns {Promise<Object|null>}
 */
DashOverview.safeCreate = async function (data) {
  try {
    return await this.create(data);
  } catch (error) {
    console.error("[DASH MODEL][CREATE ERROR]", {
      data,
      message: error.message,
    });
    return null;
  }
};

/**
 * Increment a numeric field safely (atomic)
 *
 * @param {number} id
 * @param {string} field
 * @param {number} [value=1]
 * @returns {Promise<boolean>}
 *
 * @example
 * await DashOverview.incrementField(1, "total_orders", 1);
 */
DashOverview.incrementField = async function (id, field, value = 1) {
  try {
    if (!id || !field) return false;

    await this.increment(field, {
      by: value,
      where: { id },
    });

    return true;
  } catch (error) {
    console.error("[DASH MODEL][INCREMENT ERROR]", {
      field,
      value,
      message: error.message,
    });
    return false;
  }
};

/**
 * Reset today's metrics (cron usage)
 *
 * @param {number} id
 * @returns {Promise<boolean>}
 */
DashOverview.resetTodayStats = async function (id) {
  try {
    if (!id) return false;

    await this.update(
      {
        today_revenue: 0,
        new_customers: 0,
      },
      { where: { id } },
    );

    return true;
  } catch (error) {
    console.error("[DASH MODEL][RESET ERROR]", error.message);
    return false;
  }
};

/**
 * Safe update wrapper
 *
 * @param {Object} data
 * @param {Object} where
 * @returns {Promise<boolean>}
 */
DashOverview.safeUpdate = async function (data, where) {
  try {
    await this.update(data, { where });
    return true;
  } catch (error) {
    console.error("[DASH MODEL][UPDATE ERROR]", {
      data,
      where,
      message: error.message,
    });
    return false;
  }
};

/**
 * ----------------------------------------
 * 🔥 OPTIONAL: ENSURE SINGLETON ROW
 * ----------------------------------------
 * Ensures at least one row exists (id = 1)
 */
DashOverview.ensureSingleton = async function () {
  try {
    const existing = await this.findByPk(1);

    if (!existing) {
      await this.create({ id: 1 });
    }

    return true;
  } catch (error) {
    console.error("[DASH MODEL][SINGLETON ERROR]", error.message);
    return false;
  }
};

export default DashOverview;
