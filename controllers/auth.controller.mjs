import bcrypt from "bcrypt";
import Joi from "joi";
import User from "../models/User.model.mjs";

/**
 * ----------------------------------------
 * 🔐 LOGIN CONTROLLER
 * ----------------------------------------
 */

/**
 * Validation schema for login
 */
const loginSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
});

/**
 * Authenticates a user and creates a session.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<void>}
 */
export async function login(req, res) {
  try {
    // ✅ Validate input
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        ok: false,
        message: "Validation failed",
        details: error.details[0].message,
      });
    }

    const { username, password } = value;

    // 🔍 Find user
    const user = User.findOne({
      where: { username },
    });

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Invalid credentials",
      });
    }

    // 🔑 Compare password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: "Invalid credentials",
      });
    }

    // ✅ Create session
    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
    };

    return res.json({
      ok: true,
      message: "Logged in successfully",
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("[AUTH][LOGIN ERROR]", err);

    return res.status(500).json({
      ok: false,
      message: "Login failed",
    });
  }
}

/**
 * ----------------------------------------
 * 🚪 LOGOUT CONTROLLER
 * ----------------------------------------
 */

/**
 * Destroys user session.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */
export function logout(req, res) {
  try {
    req.session.destroy((err) => {
      if (err) {
        console.error("[AUTH][LOGOUT ERROR]", err);
        return res.status(500).json({
          ok: false,
          message: "Logout failed",
        });
      }

      res.json({
        ok: true,
        message: "Logged out successfully",
      });
    });
  } catch (err) {
    console.error("[AUTH][LOGOUT CRASH]", err);

    return res.status(500).json({
      ok: false,
      message: "Logout failed",
    });
  }
}

/**
 * ----------------------------------------
 * 🔑 UPDATE PASSWORD
 * ----------------------------------------
 */

/**
 * Validation schema for password update
 */
const updatePasswordSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  oldPassword: Joi.string().min(6).required(),
  newPassword: Joi.string().min(6).required(),
  newUsername: Joi.string().min(3).max(50).required(),
});

/**
 * Updates username and password securely.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<void>}
 */
export async function updatePassword(req, res) {
  try {
    // ✅ Validate input
    const { error, value } = updatePasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        ok: false,
        message: "Validation failed",
        details: error.details[0].message,
      });
    }

    const { username, oldPassword, newPassword, newUsername } = value;

    const user = User.findOne({
      where: { username },
    });

    if (!user) {
      return res.status(404).json({
        ok: false,
        message: "User not found",
      });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);

    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: "Old password is incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    User.update(
      {
        username: newUsername,
        password: hashedPassword,
      },
      { where: { id: user.id } },
    );

    // 🔥 update session also
    if (req.session?.user) {
      req.session.user.username = newUsername;
    }

    return res.json({
      ok: true,
      message: "Credentials updated successfully",
    });
  } catch (err) {
    console.error("[AUTH][UPDATE ERROR]", err);

    return res.status(500).json({
      ok: false,
      message: "Update failed",
    });
  }
}

/**
 * ----------------------------------------
 * 👤 GET CURRENT USER
 * ----------------------------------------
 */

/**
 * Returns current authenticated user session.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 */
export const getMe = (req, res) => {
  try {
    if (req.session?.user) {
      return res.json({
        ok: true,
        isAuthenticated: true,
        user: req.session.user,
      });
    }

    return res.status(401).json({
      ok: false,
      isAuthenticated: false,
      message: "Not authenticated",
    });
  } catch (err) {
    console.error("[AUTH][GETME ERROR]", err);

    return res.status(500).json({
      ok: false,
      isAuthenticated: false,
      message: "Failed to get user info",
    });
  }
};

/**
 * ----------------------------------------
 * 🆕 CREATE USER (REGISTER)
 * ----------------------------------------
 */

/**
 * Validation schema for user creation
 */
const createUserSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

/**
 * Creates a new user securely.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @returns {Promise<void>}
 */
export async function createUser(req, res) {
  try {
    // ✅ Validate input
    const { error, value } = createUserSchema.validate(req.body);

    if (error) {
      return res.status(400).json({
        ok: false,
        message: "Validation failed",
        details: error.details[0].message,
      });
    }

    const { username, email, password } = value;

    // 🔍 Check existing user (safe helpers)
    const existingByEmail = User.findByEmail(email);
    if (existingByEmail) {
      return res.status(409).json({
        ok: false,
        message: "Email already in use",
      });
    }

    const existingByUsername = User.findByUsername(username);
    if (existingByUsername) {
      return res.status(409).json({
        ok: false,
        message: "Username already taken",
      });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 💾 Create user (safeCreate prevents crash)
    const newUser = User.safeCreate({
      username,
      email,
      password: hashedPassword,
    });

    if (!newUser) {
      return res.status(500).json({
        ok: false,
        message: "Failed to create user",
      });
    }

    // 🔥 Auto login (optional but useful)
    req.session.user = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
    };

    // ✅ Remove password before sending
    const safeUser = User.sanitize(newUser);

    return res.status(201).json({
      ok: true,
      message: "User created successfully",
      user: safeUser,
    });
  } catch (err) {
    console.error("[AUTH][CREATE USER ERROR]", err);

    return res.status(500).json({
      ok: false,
      message: "User creation failed",
    });
  }
}
