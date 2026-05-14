import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { IsoRequirement } from "../models/index.js";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  try {
    const filter = {};

    if (req.query.type) {
      filter.type = req.query.type;
    }

    if (req.query.theme) {
      filter.theme = req.query.theme;
    }

    const items = await IsoRequirement.find(filter)
      .sort({ code: 1 })
      .lean();

    res.json({
      items,
      total: items.length,
    });
  } catch (err) {
    console.error("[iso-requirements] error:", err);
    res.status(500).json({
      error: { message: "Failed to fetch ISO requirements" },
    });
  }
});

export default router;