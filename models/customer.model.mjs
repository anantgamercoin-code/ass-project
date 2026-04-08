import { DataTypes, Op, Sequelize } from "sequelize";
import sequelize from "../config/db.mjs";

/**
 * ----------------------------------------
 * 👤 CUSTOMER MODEL (SEQUELIZE)
 * ----------------------------------------
 * Represents application users/customers.
 *
 * @typedef {Object} CustomerAttributes
 * @property {number} id
 * @property {string} mobile
 * @property {string} email
 * @property {string} username
 * @property {string} password
 * @property {number} total_orders
 * @property {number} spending
 * @property {Date} last_ordered_at
 * @property {Date} created_at
 */
const Customer = sequelize.define(
  "Customer",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    mobile: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
      validate: {
        notEmpty: true,
      },
    },

    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        isEmail: true,
      },
    },

    username: {
      type: DataTypes.STRING,
      allowNull: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    total_orders: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },

    spending: {
      type: DataTypes.FLOAT,
      defaultValue: 0,
    },

    last_ordered_at: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    created_at: {
      type: DataTypes.DATE,
      defaultValue: Sequelize.NOW,
    },
  },
  {
    tableName: "customers",
    timestamps: false, // you manually manage created_at
  },
);

/**
 * ----------------------------------------
 * 🧠 STATIC METHODS (HELPERS)
 * ----------------------------------------
 */

/**
 * Find customer by mobile number
 * @param {string} mobile
 * @returns {Promise<Object|null>}
 */
Customer.findByMobile = async function (mobile) {
  try {
    if (!mobile) return null;
    return await this.findOne({ where: { mobile } });
  } catch (error) {
    console.error("[CUSTOMER][findByMobile ERROR]", error.message);
    return null;
  }
};

/**
 * Safe create (prevents crash)
 * @param {Object} data
 * @returns {Promise<Object|null>}
 */
Customer.safeCreate = async function (data) {
  try {
    return await this.create(data);
  } catch (error) {
    console.error("[CUSTOMER][CREATE ERROR]", {
      data,
      message: error.message,
    });
    return null;
  }
};

/**
 * Increment total orders safely
 * @param {number} customerId
 * @returns {Promise<boolean>}
 */
Customer.incrementOrders = async function (customerId) {
  try {
    if (!customerId) return false;

    await this.increment("total_orders", {
      by: 1,
      where: { id: customerId },
    });

    return true;
  } catch (error) {
    console.error("[CUSTOMER][incrementOrders ERROR]", error.message);
    return false;
  }
};

/**
 * Add spending safely
 * @param {number} customerId
 * @param {number} amount
 * @returns {Promise<boolean>}
 */
Customer.addSpending = async function (customerId, amount) {
  try {
    if (!customerId || !amount) return false;

    await this.increment("spending", {
      by: amount,
      where: { id: customerId },
    });

    return true;
  } catch (error) {
    console.error("[CUSTOMER][addSpending ERROR]", error.message);
    return false;
  }
};

/**
 * Update last ordered timestamp
 * @param {number} customerId
 * @returns {Promise<boolean>}
 */
Customer.touchLastOrder = async function (customerId) {
  try {
    if (!customerId) return false;

    await this.update(
      { last_ordered_at: new Date() },
      { where: { id: customerId } },
    );

    return true;
  } catch (error) {
    console.error("[CUSTOMER][touchLastOrder ERROR]", error.message);
    return false;
  }
};

export default Customer;
