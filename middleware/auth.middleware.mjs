/**
 * ----------------------------------------
 * 🔐 AUTH MIDDLEWARE
 * ----------------------------------------
 */

/**
 * Middleware to protect routes.
 * Ensures user is authenticated via session.
 *
 * Adds `req.user` for downstream usage.
 *
 * @param {import("express").Request} req
 * @param {import("express").Response} res
 * @param {import("express").NextFunction} next
 * @returns {void}
 *
 * @example
 * router.get("/profile", auth, (req, res) => {
 *   res.json(req.user);
 * });
 */
export default function auth(req, res, next) {
  try {
    // ✅ Check session existence
    if (!req.session || !req.session.user) {
      return res.status(401).json({
        ok: false,
        message: "Unauthorized",
      });
    }

    // ✅ Attach user to request (safe access)
    req.user = req.session.user;

    return next();
  } catch (error) {
    console.error("[AUTH MIDDLEWARE ERROR]", {
      message: error.message,
      stack: error.stack,
    });

    return res.status(500).json({
      ok: false,
      message: "Authentication failed",
    });
  }
}

/**
 * ----------------------------------------
 * OPTIONAL HELPERS (NON-BREAKING)
 * ----------------------------------------
 */

/**
 * Optional middleware to allow only specific roles.
 * (Only works if you store role in session)
 *
 * @param {...string} roles
 * @returns {Function}
 *
 * @example
 * router.get("/admin", auth, allowRoles("admin"), handler);
 */
export const allowRoles = (...roles) => {
  return (req, res, next) => {
    try {
      const user = req.session?.user;

      if (!user || !roles.includes(user.role)) {
        return res.status(403).json({
          ok: false,
          message: "Forbidden",
        });
      }

      next();
    } catch (error) {
      console.error("[ROLE AUTH ERROR]", error.message);

      return res.status(500).json({
        ok: false,
        message: "Authorization failed",
      });
    }
  };
};

/**
 * Checks if request is authenticated (utility function)
 *
 * @param {import("express").Request} req
 * @returns {boolean}
 */
export const isAuthenticated = (req) => {
  return !!req.session?.user;
};
