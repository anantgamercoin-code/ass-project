import BaseModel from "../services/db-orm/baseModel.mjs";

/**
 * ----------------------------------------
 * 🧾 ORDER MODEL
 * ----------------------------------------
 */

/**
 * Represents an order placed by a customer.
 *
 * Stores order details, payment info, and items (JSON string).
 *
 * @class Order
 * @extends BaseModel
 */
export default class Order extends BaseModel {
  /**
   * Database table name
   * @type {string}
   */
  static table = "orders";

  /**
   * Table schema definition
   *
   * @type {Record<string, string>}
   */
  static schema = {
    id: "INTEGER PRIMARY KEY AUTOINCREMENT",

    order_id: "TEXT UNIQUE", // ORD001 etc
    customer_mobile: "TEXT",

    description: "TEXT",

    status: "TEXT", // Pending, Completed, Cancelled
    payment_mode: "TEXT", // Cash, UPI, Card

    payment_status: "TEXT", // Paid, Unpaid

    amount: "REAL",

    priority: "TEXT", // Normal, High

    note: "TEXT",

    items: "TEXT", // JSON string (array)

    ordered_at: "DATETIME",

    created_at: "DATETIME DEFAULT CURRENT_TIMESTAMP"
  };

  /**
   * ----------------------------------------
   * OPTIONAL HELPERS (NON-BREAKING)
   * ----------------------------------------
   */

  /**
   * Safely parse items JSON
   *
   * @param {string} items
   * @returns {Array|null}
   */
  static parseItems(items) {
    try {
      if (!items) return [];
      return JSON.parse(items);
    } catch (error) {
      console.error("[ORDER][PARSE ITEMS ERROR]", error.message);
      return [];
    }
  }

  /**
   * Safely stringify items array
   *
   * @param {Array} items
   * @returns {string}
   */
  static stringifyItems(items) {
    try {
      if (!Array.isArray(items)) return "[]";
      return JSON.stringify(items);
    } catch (error) {
      console.error("[ORDER][STRINGIFY ITEMS ERROR]", error.message);
      return "[]";
    }
  }

  /**
   * Safe create (prevents crash on duplicate order_id etc.)
   *
   * @param {object} data
   * @returns {object|null}
   */
  static safeCreate(data) {
    try {
      // ensure items stored as string
      if (data?.items && Array.isArray(data.items)) {
        data.items = this.stringifyItems(data.items);
      }

      return this.create(data);
    } catch (error) {
      console.error("[ORDER][CREATE ERROR]", {
        data,
        message: error.message,
      });
      return null;
    }
  }

  /**
   * Find order by order_id
   *
   * @param {string} orderId
   * @returns {object|null}
   */
  static findByOrderId(orderId) {
    try {
      if (!orderId) return null;

      return this.findOne({
        where: { order_id: orderId },
      });
    } catch (error) {
      console.error("[ORDER][FIND ERROR]", error.message);
      return null;
    }
  }

  /**
   * Safely update order status
   *
   * @param {number} id
   * @param {string} status
   * @returns {object|null}
   */
  static updateStatus(id, status) {
    try {
      if (!id || !status) return null;

      return this.update(
        { status },
        { where: { id } }
      );
    } catch (error) {
      console.error("[ORDER][STATUS UPDATE ERROR]", error.message);
      return null;
    }
  }

  /**
   * Safely update payment status
   *
   * @param {number} id
   * @param {string} paymentStatus
   * @returns {object|null}
   */
  static updatePaymentStatus(id, paymentStatus) {
    try {
      if (!id || !paymentStatus) return null;

      return this.update(
        { payment_status: paymentStatus },
        { where: { id } }
      );
    } catch (error) {
      console.error("[ORDER][PAYMENT UPDATE ERROR]", error.message);
      return null;
    }
  }

  /**
   * Get parsed order (items auto parsed)
   *
   * @param {number} id
   * @returns {object|null}
   */
  static getWithParsedItems(id) {
    try {
      const order = this.findByPk(id);
      if (!order) return null;

      return {
        ...order,
        items: this.parseItems(order.items),
      };
    } catch (error) {
      console.error("[ORDER][GET PARSED ERROR]", error.message);
      return null;
    }
  }
}