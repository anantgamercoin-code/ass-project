import { DataTypes } from "sequelize";
import sequelize from "../connection/db.mjs";

/**
 * ----------------------------------------
 * 👤 USER MODEL (SEQUELIZE)
 * ----------------------------------------
 *
 * Represents an application user (admin/system user).
 *
 * Includes:
 * - authentication fields
 * - safe helper methods
 *
 * @typedef {Object} UserAttributes
 * @property {number} id
 * @property {string} email
 * @property {string} username
 * @property {string} password
 * @property {Date} created_at
 * @property {Date} updated_at
 */
const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },

    email: {
      type: DataTypes.STRING,
      allowNull: true,
      unique: true,
      validate: {
        isEmail: true,
      },
    },

    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },

    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },

    role: {
      type: DataTypes.STRING,
      defaultValue: "admin",
    },

    created_at: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },

    updated_at: {
      type: DataTypes.DATE,
    },
  },
  {
    tableName: "users",
    timestamps: false,
  },
);

/**
 * ----------------------------------------
 * 🧠 STATIC HELPERS
 * ----------------------------------------
 */

/**
 * Find user by email
 *
 * @param {string} email
 * @returns {Promise<Object|null>}
 */
User.findByEmail = async function (email) {
  try {
    if (!email) return null;

    return await this.findOne({
      where: { email },
    });
  } catch (error) {
    console.error("[USER][FIND EMAIL ERROR]", error.message);
    return null;
  }
};

/**
 * Find user by username
 *
 * @param {string} username
 * @returns {Promise<Object|null>}
 */
User.findByUsername = async function (username) {
  try {
    if (!username) return null;

    return await this.findOne({
      where: { username },
    });
  } catch (error) {
    console.error("[USER][FIND USERNAME ERROR]", error.message);
    return null;
  }
};

/**
 * Safely create user
 * Handles duplicate email/username errors
 *
 * @param {Object} data
 * @returns {Promise<Object|null>}
 */
User.safeCreate = async function (data) {
  try {
    return await this.create(data);
  } catch (error) {
    console.error("[USER][CREATE ERROR]", {
      data,
      message: error.message,
    });
    return null;
  }
};

/**
 * Safely update user
 *
 * @param {number} id
 * @param {Object} data
 * @returns {Promise<boolean>}
 */
User.safeUpdate = async function (id, data) {
  try {
    if (!id || !data) return false;

    await this.update(data, {
      where: { id },
    });

    return true;
  } catch (error) {
    console.error("[USER][UPDATE ERROR]", {
      id,
      data,
      message: error.message,
    });
    return false;
  }
};

/**
 * Update password safely
 *
 * @param {number} id
 * @param {string} hashedPassword
 * @returns {Promise<boolean>}
 */
User.updatePassword = async function (id, hashedPassword) {
  try {
    if (!id || !hashedPassword) return false;

    await this.update(
      {
        password: hashedPassword,
        updated_at: new Date(),
      },
      { where: { id } },
    );

    return true;
  } catch (error) {
    console.error("[USER][PASSWORD UPDATE ERROR]", error.message);
    return false;
  }
};

/**
 * Remove sensitive fields (password) before sending to client
 *
 * @param {Object} user
 * @returns {Object|null}
 */
User.sanitize = function (user) {
  try {
    if (!user) return null;

    const plain = user.toJSON ? user.toJSON() : user;

    // remove password
    delete plain.password;

    return plain;
  } catch (error) {
    console.error("[USER][SANITIZE ERROR]", error.message);
    return null;
  }
};

/**
 * Update updated_at timestamp
 *
 * @param {number} id
 * @returns {Promise<boolean>}
 */
User.touch = async function (id) {
  try {
    if (!id) return false;

    await this.update({ updated_at: new Date() }, { where: { id } });

    return true;
  } catch (error) {
    console.error("[USER][TOUCH ERROR]", error.message);
    return false;
  }
};

export default User;
