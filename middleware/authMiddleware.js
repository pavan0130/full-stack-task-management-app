// ============================================
// Authentication Middleware
// Protects routes by verifying JWT tokens
// ============================================

const jwt = require("jsonwebtoken");
require("dotenv").config();

/**
 * Middleware to verify JWT token from the Authorization header.
 * On success, attaches the decoded user to `req.user`.
 * On failure, returns a 401 or 403 response.
 */
function authMiddleware(req, res, next) {
  // Get token from Authorization header (format: "Bearer <token>")
  const authHeader = req.headers.authorization;

  // Check if the header exists and starts with "Bearer "
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Access denied. No token provided.",
    });
  }

  // Extract the token string (remove "Bearer " prefix)
  const token = authHeader.split(" ")[1];

  try {
    // Verify the token using our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user info to the request object for downstream handlers
    req.user = decoded;

    // Proceed to the next middleware / route handler
    next();
  } catch (err) {
    // Token is invalid, expired, or tampered with
    return res.status(403).json({
      error: "Invalid or expired token.",
    });
  }
}

module.exports = authMiddleware;
