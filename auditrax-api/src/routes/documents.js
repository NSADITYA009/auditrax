// Document routes.
// Lists documents for the user's org.

import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { Document } from "../models/index.js";

const router = Router();

// GET /documents
router.get("/", requireAuth, async (req, res) => {
  try {
    const filter = { org_id: req.user.org_id };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const items = await Document.find(filter)
      .sort({ created_at: -1 })
      .lean();

    res.json({ items, total: items.length });
  } catch (err) {
    res.status(500).json({
      error: { message: "Failed to fetch documents" },
    });
  }
});

// GET /documents/:id
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const doc = await Document.findOne({
      _id: req.params.id,
      org_id: req.user.org_id,
    }).lean();

    if (!doc) {
      return res.status(404).json({
        error: { message: "Document not found" },
      });
    }

    res.json(doc);
  } catch (err) {
    res.status(500).json({
      error: { message: "Failed to fetch document" },
    });
  }
});

export default router;