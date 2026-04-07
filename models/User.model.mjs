import BaseModel from "../services/db-orm/baseModel.mjs";

/**
 * ----------------------------------------
 * 👤 USER MODEL
 * ----------------------------------------
 */

/**
 * Represents an application user (admin / system user).
 *
 * Handles authentication-related data.
 *
 * @class User
 * @extends BaseModel
 */
export default class User extends BaseModel {
  /**
   * Database table name
   * @type {string}
   */
  static table = "users";

  /**
   * Table schema definition
   *
   * @type {Record<string, string>}
   */
  static schema = {
    id: "INTEGER PRIMARY KEY AUTOINCREMENT",

    email: "TEXT UNIQUE NOT NULL",
    username: "TEXT UNIQUE NOT NULL",
    password: "TEXT NOT NULL",

    created_at: "DATETIME DEFAULT CURRENT_TIMESTAMP",
    updated_at: "DATETIME",
  };

  /**
   * ----------------------------------------
   * OPTIONAL HELPERS (NON-BREAKING)
   * ----------------------------------------
   */

  /**
   * Find user by email
   *
   * @param {string} email
   * @returns {object|null}
   */
  static findByEmail(email) {
    try {
      if (!email) return null;

      return this.findOne({
        where: { email },
      });
    } catch (error) {
      console.error("[USER][FIND EMAIL ERROR]", error.message);
      return null;
    }
  }

  /**
   * Find user by username
   *
   * @param {string} username
   * @returns {object|null}
   */
  static findByUsername(username) {
    try {
      if (!username) return null;

      return this.findOne({
        where: { username },
      });
    } catch (error) {
      console.error("[USER][FIND USERNAME ERROR]", error.message);
      return null;
    }
  }

  /**
   * Safe create (handles unique constraint errors)
   *
   * @param {object} data
   * @returns {object|null}
   */
  static safeCreate(data) {
    try {
      return this.create(data);
    } catch (error) {
      console.error("[USER][CREATE ERROR]", {
        data,
        message: error.message,
      });
      return null;
    }
  }

  /**
   * Safe update user
   *
   * @param {number} id
   * @param {object} data
   * @returns {object|null}
   */
  static safeUpdate(id, data) {
    try {
      if (!id || !data) return null;

      return this.update(data, {
        where: { id },
      });
    } catch (error) {
      console.error("[USER][UPDATE ERROR]", {
        id,
        data,
        message: error.message,
      });
      return null;
    }
  }

  /**
   * Update password safely
   *
   * @param {number} id
   * @param {string} hashedPassword
   * @returns {object|null}
   */
  static updatePassword(id, hashedPassword) {
    try {
      if (!id || !hashedPassword) return null;

      return this.update(
        {
          password: hashedPassword,
          updated_at: new Date().toISOString(),
        },
        { where: { id } },
      );
    } catch (error) {
      console.error("[USER][PASSWORD UPDATE ERROR]", error.message);
      return null;
    }
  }

  /**
   * Remove sensitive fields before sending to client
   *
   * @param {object} user
   * @returns {object|null}
   */
  static sanitize(user) {
    try {
      if (!user) return null;

      // eslint-disable-next-line no-unused-vars
      const { password, ...safeUser } = user;
      return safeUser;
    } catch (error) {
      console.error("[USER][SANITIZE ERROR]", error.message);
      return null;
    }
  }

  /**
   * Touch updated_at timestamp
   *
   * @param {number} id
   * @returns {object|null}
   */
  static touch(id) {
    try {
      if (!id) return null;

      return this.update(
        {
          updated_at: new Date().toISOString(),
        },
        { where: { id } },
      );
    } catch (error) {
      console.error("[USER][TOUCH ERROR]", error.message);
      return null;
    }
  }
}
