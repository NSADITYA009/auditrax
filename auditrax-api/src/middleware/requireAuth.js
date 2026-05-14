import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({
      error: { message: "Missing or malformed Authorization header" },
    });
  }

  const token = header.slice("Bearer ".length);

  try {
    const decoded = jwt.verify(token, env.jwtSecret, {
      algorithms: ["HS256"],
    });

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
