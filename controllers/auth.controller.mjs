import bcrypt from "bcrypt";
import Joi from "joi";
import jwt from "jsonwebtoken";
import User from "../models/user.model.mjs";

const isProd = process.env.NODE_ENV === "production";

/**
 * ----------------------------------------
 * 🔐 HELPERS
 * ----------------------------------------
 */

/**
 * Generate JWT token
 */
function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "1d",
    },
  );
}

/**
 * Send token as secure cookie
 */
function sendAuthCookie(res, token) {
  res.cookie("token", token, {
    httpOnly: true, // 🔒 cannot access via JS
    secure: isProd, // HTTPS only in prod
    sameSite: isProd ? "none" : "lax", // 🔥 required for different frontend
    maxAge: 24 * 60 * 60 * 1000, // 1 day
  });
}

/**
 * ----------------------------------------
 * 🔐 VALIDATION SCHEMAS
 * ----------------------------------------
 */

const loginSchema = Joi.object({
  username: Joi.string().min(3).max(50).required(),
  password: Joi.string().min(6).required(),
});

const updatePasswordSchema = Joi.object({
  username: Joi.string().required(),
  oldPassword: Joi.string().required(),
  newPassword: Joi.string().required(),
  newUsername: Joi.string().required(),
});

const createUserSchema = Joi.object({
  username: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

/**
 * ----------------------------------------
 * 🔐 LOGIN
 * ----------------------------------------
 */
export async function login(req, res) {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        ok: false,
        message: error.details[0].message,
      });
    }

    const { username, password } = value;

    const user = await User.findByUsername(username);

    if (!user) {
      return res.status(401).json({
        ok: false,
        message: "Invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        ok: false,
        message: "Invalid credentials",
      });
    }

    // 🔐 Generate token
    const token = generateToken(user);

    // 🍪 Send cookie
    sendAuthCookie(res, token);

    return res.json({
      ok: true,
      message: "Logged in successfully",
      user: User.sanitize(user),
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
 * 🚪 LOGOUT
 * ----------------------------------------
 */
export function logout(req, res) {
  try {
    // ❌ Clear cookie
    res.clearCookie("token", {
      httpOnly: true,
      sameSite: isProd ? "none" : "lax",
      secure: isProd,
    });

    return res.json({
      ok: true,
      message: "Logged out successfully",
    });
  } catch (err) {
    console.error("[AUTH][LOGOUT ERROR]", err);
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
export async function updatePassword(req, res) {
  try {
    const { error, value } = updatePasswordSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        ok: false,
        message: error.details[0].message,
      });
    }

    const { username, oldPassword, newPassword, newUsername } = value;

    const user = await User.findByUsername(username);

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

    const updated = await User.safeUpdate(user.id, {
      username: newUsername,
      password: hashedPassword,
      updated_at: new Date(),
    });

    if (!updated) {
      return res.status(500).json({
        ok: false,
        message: "Update failed",
      });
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
 *
 * Uses auth middleware (req.user)
 */
export function getMe(req, res) {
  try {
    if (req.user) {
      return res.json({
        ok: true,
        isAuthenticated: true,
        user: req.user,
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
      message: "Failed to get user info",
    });
  }
}

/**
 * ----------------------------------------
 * 👑 CREATE DEFAULT ADMIN (ON SERVER START)
 * ----------------------------------------
 *
 * Ensures that at least one admin user exists.
 * Uses environment variables for credentials.
 *
 * Safe for production: will NOT create duplicate admin.
 *
 * @returns {Promise<void>}
 */
export const createDefaultAdmin = async () => {
  try {
    const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
    const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

    console.log(ADMIN_PASSWORD, ADMIN_USERNAME);

    // ✅ Validate env
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
      throw new Error("Missing ADMIN_USERNAME or ADMIN_PASSWORD in .env");
    }

    // 🔍 Check if admin already exists
    const existingAdmin = await User.findOne({
      where: { username: ADMIN_USERNAME },
    });

    if (existingAdmin) {
      console.log("✔ Admin already exists");
      return;
    }

    // 🔐 Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, saltRounds);

    // 🧑‍💻 Create admin user
    await User.create({
      username: ADMIN_USERNAME,
      password: hashedPassword,
      role: "admin", // important for future role checks
    });

    console.log("🚀 Default admin created successfully");
  } catch (error) {
    console.error("❌ Error creating default admin:", error.message);
  }
};
