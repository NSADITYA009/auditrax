// Checks if the authenticated user has one of the allowed roles.
// Must be used AFTER requireAuth (needs req.user to exist).
//
// Usage in routes:
//   router.get('/admin-stuff', requireAuth, requireRole(['admin']), handler)
//
// MVP: everyone is admin, so this always passes. But the call site
// is in place — when you add 'viewer' or 'auditor' roles in v2,
// you change the seed data, not the middleware.

export function requireRole(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: { message: "Authentication required" },
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: { message: `Requires one of these roles: ${allowedRoles.join(", ")}` },
      });
    }

    next();
  };
}