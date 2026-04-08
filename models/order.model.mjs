import { DataTypes } from "sequelize";
import sequelize from "../config/db.mjs";

/**
 * ----------------------------------------
 * 🧾 ORDER MODEL (SEQUELIZE)
 * ----------------------------------------
 *
 * Represents an order placed by a customer.
 *
 * Includes:
 * - payment details
 * - status tracking
 * - items (stored as JSON)
 *
 * @typedef {Object} OrderAttributes
 * @property {number} id
 * @property {string} order_id
 * @property {string} customer_mobile
 * @property {string} description
 * @property {"Pending"|"Completed"|"Cancelled"} status
 * @property {"Cash"|"UPI"|"Card"} payment_mode
 * @property {"Paid"|"Unpaid"} payment_status
 * @property {number} amount
 * @property {"Normal"|"High"} priority
 * @property {string} note
 * @property {Array} items
 * @property {Date} ordered_at
 * @property {Date} created_at
 */
const Order = sequelize.define(
  "Order",
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },

    order_id: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },

    customer_mobile: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    description: {
      type: DataTypes.TEXT,
    },

    status: {
      type: DataTypes.ENUM("Pending", "Completed", "Cancelled"),
      defaultValue: "Pending",
    },

    payment_mode: {
      type: DataTypes.ENUM("Cash", "UPI", "Card"),
    },

    payment_status: {
      type: DataTypes.ENUM("Paid", "Unpaid"),
      defaultValue: "Unpaid",
    },

    amount: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },

    priority: {
      type: DataTypes.ENUM("Normal", "High"),
      defaultValue: "Normal",
    },

    note: {
      type: DataTypes.TEXT,
    },

    /**
     * 🔥 IMPORTANT:
     * Use JSON instead of TEXT (auto stringify/parse)
     */
    items: {
      type: DataTypes.JSON,
      allowNull: false,
      defaultValue: [],
    },

    ordered_at: {
      type: DataTypes.DATE,
    },

    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "orders",
    timestamps: false,
  },
);

/**
 * ----------------------------------------
 * 🧠 STATIC HELPERS
 * ----------------------------------------
 */

/**
 * Safely create order
 * Handles duplicate order_id and validation errors
 *
 * @param {Object} data
 * @returns {Promise<Object|null>}
 */
Order.safeCreate = async function (data) {
  try {
    return await this.create(data);
  } catch (error) {
    console.error("[ORDER][CREATE ERROR]", {
      data,
      message: error.message,
    });
    return null;
  }
};

/**
 * Find order by order_id
 *
 * @param {string} orderId
 * @returns {Promise<Object|null>}
 */
Order.findByOrderId = async function (orderId) {
  try {
    if (!orderId) return null;

    return await this.findOne({
      where: { order_id: orderId },
    });
  } catch (error) {
    console.error("[ORDER][FIND ERROR]", error.message);
    return null;
  }
};

/**
 * Update order status safely
 *
 * @param {number} id
 * @param {"Pending"|"Completed"|"Cancelled"} status
 * @returns {Promise<boolean>}
 */
Order.updateStatus = async function (id, status) {
  try {
    if (!id || !status) return false;

    await this.update({ status }, { where: { id } });
    return true;
  } catch (error) {
    console.error("[ORDER][STATUS UPDATE ERROR]", error.message);
    return false;
  }
};

/**
 * Update payment status safely
 *
 * @param {number} id
 * @param {"Paid"|"Unpaid"} paymentStatus
 * @returns {Promise<boolean>}
 */
Order.updatePaymentStatus = async function (id, paymentStatus) {
  try {
    if (!id || !paymentStatus) return false;

    await this.update({ payment_status: paymentStatus }, { where: { id } });

    return true;
  } catch (error) {
    console.error("[ORDER][PAYMENT UPDATE ERROR]", error.message);
    return false;
  }
};

/**
 * Get order with items already parsed (Sequelize JSON does this automatically)
 *
 * @param {number} id
 * @returns {Promise<Object|null>}
 */
Order.getWithParsedItems = async function (id) {
  try {
    const order = await this.findByPk(id);
    if (!order) return null;

    return order.toJSON(); // items already parsed
  } catch (error) {
    console.error("[ORDER][GET ERROR]", error.message);
    return null;
  }
};

export default Order;
