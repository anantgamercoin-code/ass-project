import jwt from "jsonwebtoken";

/**
 * ----------------------------------------
 * 🔐 AUTH MIDDLEWARE (JWT + COOKIE)
 * ----------------------------------------
 *
 * Protects routes using JWT stored in HTTP-only cookies.
 * No session required.
 *
 * - Reads token from cookie
 * - Verifies token
 * - Attaches user to req.user
 */
export default function auth(req, res, next) {
  try {
    // 🍪 Get token from cookie
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        ok: false,
        message: "Unauthorized - No token",
      });
    }

    // 🔐 Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // ✅ Attach user to request
    req.user = {
      id: decoded.id,
      username: decoded.username,
      role: decoded.role,
    };

    return next();
  } catch (error) {
    console.error("[AUTH MIDDLEWARE ERROR]", {
      message: error.message,
    });

    return res.status(401).json({
      ok: false,
      message: "Unauthorized - Invalid or expired token",
    });
  }
}
