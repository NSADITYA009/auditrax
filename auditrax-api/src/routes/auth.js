// Auth routes.
// Currently just /auth/me — returns the current user as the backend sees them.
// Used to verify that JWT verification works end-to-end.

import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

// GET /auth/me — returns the user info extracted from the JWT.
// Protected: requires valid Bearer token.
router.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});

export default router;