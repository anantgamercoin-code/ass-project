import express from "express";
import auth from "../middleware/auth.middleware.mjs";
import {
  createUser,
  getMe,
  login,
  logout,
  updatePassword,
} from "../controllers/auth.controller.mjs";

/**
 * ----------------------------------------
 * 🔐 AUTH ROUTES
 * ----------------------------------------
 */

const router = express.Router();

/**
 * Async wrapper to prevent unhandled promise rejections
 *
 * @param {Function} fn
 * @returns {Function}
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * ----------------------------------------
 * PUBLIC ROUTES
 * ----------------------------------------
 */

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user
 * @access  Public
 */
router.post("/login", asyncHandler(login));
router.post("/register", asyncHandler(createUser));

/**
 * ----------------------------------------
 * PROTECTED ROUTES
 * ----------------------------------------
 */

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (destroy session)
 * @access  Private
 */
router.post("/logout", auth, asyncHandler(logout));

/**
 * @route   POST /api/auth/update-password
 * @desc    Update user credentials
 * @access  Private
 */
router.post("/update-password", auth, asyncHandler(updatePassword));

/**
 * @route   GET /api/auth/me
 * @desc    Get current authenticated user
 * @access  Public (session-based check inside)
 */
router.get("/me", asyncHandler(getMe));

export default router;
