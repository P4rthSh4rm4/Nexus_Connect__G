// backend/src/routes/notices.routes.js
const express = require("express");
const Notice = require("../models/Notice");
const { protect, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

// GET /api/notices  (public or protected as you like)
router.get("/", async (req, res) => {
  try {
    const notices = await Notice.findActive();
    res.json(notices);
  } catch (err) {
    console.error("Get notices error:", err.message);
    res.status(500).json({ message: "Failed to fetch notices." });
  }
});

// POST /api/notices  (admin only)
router.post(
  "/",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { title, body, audience, isPinned, expiresAt } = req.body;

      const notice = await Notice.create({
        title,
        body,
        audience,
        isPinned,
        expiresAt,
        createdBy: req.user.id,
      });

      res.status(201).json(notice);
    } catch (err) {
      console.error("Create notice error:", err.message);
      res.status(500).json({ message: "Failed to create notice." });
    }
  }
);

// PUT /api/notices/:id  (admin only)
router.put(
  "/:id",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const notice = await Notice.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      if (!notice) {
        return res.status(404).json({ message: "Notice not found." });
      }

      res.json(notice);
    } catch (err) {
      console.error("Update notice error:", err.message);
      res.status(500).json({ message: "Failed to update notice." });
    }
  }
);

// DELETE /api/notices/:id  (admin only)
router.delete(
  "/:id",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;

      const notice = await Notice.findByIdAndDelete(id);
      if (!notice) {
        return res.status(404).json({ message: "Notice not found." });
      }

      res.json({ message: "Notice deleted successfully." });
    } catch (err) {
      console.error("Delete notice error:", err.message);
      res.status(500).json({ message: "Failed to delete notice." });
    }
  }
);

module.exports = router;
