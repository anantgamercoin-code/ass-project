import BaseModel from "../services/db-orm/baseModel.mjs";

/**
 * ----------------------------------------
 * 👤 CUSTOMER MODEL
 * ----------------------------------------
 */

/**
 * Customer entity representing application users/customers.
 *
 * Extends BaseModel to inherit ORM functionality.
 *
 * @class Customer
 * @extends BaseModel
 */
export default class Customer extends BaseModel {
  /**
   * Database table name
   * @type {string}
   */
  static table = "customers";

  /**
   * Table schema definition
   * (Used by BaseModel to auto-create table)
   *
   * @type {Record<string, string>}
   */
  static schema = {
    id: "INTEGER PRIMARY KEY AUTOINCREMENT",

    mobile: "TEXT UNIQUE",
    email: "TEXT",
    username: "TEXT",
    password: "TEXT",

    total_orders: "INTEGER DEFAULT 0",
    spending: "REAL DEFAULT 0",

    last_ordered_at: "DATETIME",

    created_at: "DATETIME DEFAULT CURRENT_TIMESTAMP",
  };

  /**
   * ----------------------------------------
   * OPTIONAL HELPERS (NON-BREAKING)
   * ----------------------------------------
   */

  /**
   * Finds a customer by mobile number.
   *
   * @param {string} mobile
   * @returns {object|null}
   */
  static findByMobile(mobile) {
    try {
      if (!mobile) return null;

      return this.findOne({
        where: { mobile },
      });
    } catch (error) {
      console.error("[CUSTOMER][findByMobile ERROR]", error.message);
      return null;
    }
  }

  /**
   * Safely creates a customer (prevents crash).
   *
   * @param {object} data
   * @returns {object|null}
   */
  static safeCreate(data) {
    try {
      return this.create(data);
    } catch (error) {
      console.error("[CUSTOMER][CREATE ERROR]", {
        data,
        message: error.message,
      });
      return null;
    }
  }

  /**
   * Increment total orders safely
   *
   * @param {number} customerId
   * @returns {object|null}
   */
  static incrementOrders(customerId) {
    try {
      if (!customerId) return null;

      return this.update(
        {
          total_orders: this.raw("total_orders + 1"),
        },
        { where: { id: customerId } },
      );
    } catch (error) {
      console.error("[CUSTOMER][incrementOrders ERROR]", error.message);
      return null;
    }
  }

  /**
   * Add spending safely
   *
   * @param {number} customerId
   * @param {number} amount
   * @returns {object|null}
   */
  static addSpending(customerId, amount) {
    try {
      if (!customerId || !amount) return null;

      return this.update(
        {
          spending: this.raw(`spending + ${amount}`),
        },
        { where: { id: customerId } },
      );
    } catch (error) {
      console.error("[CUSTOMER][addSpending ERROR]", error.message);
      return null;
    }
  }

  /**
   * Updates last ordered timestamp
   *
   * @param {number} customerId
   * @returns {object|null}
   */
  static touchLastOrder(customerId) {
    try {
      if (!customerId) return null;

      return this.update(
        {
          last_ordered_at: new Date().toISOString(),
        },
        { where: { id: customerId } },
      );
    } catch (error) {
      console.error("[CUSTOMER][touchLastOrder ERROR]", error.message);
      return null;
    }
  }
}
