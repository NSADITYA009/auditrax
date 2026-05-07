// Verifies the JWT from the Authorization header.
// If valid, attaches req.user with { user_id, email, org_id, role }.
// If missing or invalid, returns 401.
//
// The JWT is issued by NextAuth on the frontend. We verify it using
// the same secret (NEXTAUTH_SECRET / AUTH_SECRET). Both sides MUST
// use the same value or verification fails silently.

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      error: { message: "Missing or malformed Authorization header" },
    });
  }

  const token = header.split(" ")[1];

  try {
    const decoded = jwt.verify(token, env.jwtSecret);

    // Attach user info to the request so route handlers can use it.
    req.user = {
      user_id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      image: decoded.picture,
      org_id: decoded.org_id,
      role: decoded.role,
    };

    next();
  } catch (err) {
    return res.status(401).json({
      error: { message: "Invalid or expired token" },
    });
  }
}