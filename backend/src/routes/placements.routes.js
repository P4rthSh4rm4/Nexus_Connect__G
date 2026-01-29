// backend/src/routes/placements.routes.js
const express = require("express");
const Placement = require("../models/Placement");
const Application = require("../models/Application");
const { protect, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

// GET /api/placements/open  (public list of open drives)
router.get("/open", async (req, res) => {
  try {
    const placements = await Placement.findOpen();
    res.json(placements);
  } catch (err) {
    console.error("Get open placements error:", err.message);
    res.status(500).json({ message: "Failed to fetch placements." });
  }
});

// GET /api/placements  (admin only - all)
router.get(
  "/",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const placements = await Placement.find().sort({ createdAt: -1 });
      res.json(placements);
    } catch (err) {
      console.error("Get placements error:", err.message);
      res.status(500).json({ message: "Failed to fetch placements." });
    }
  }
);

// GET /api/placements/:id  (details, public or protected as you like)
router.get("/:id", async (req, res) => {
  try {
    const placement = await Placement.findById(req.params.id);
    if (!placement) {
      return res.status(404).json({ message: "Placement not found." });
    }
    res.json(placement);
  } catch (err) {
    console.error("Get placement error:", err.message);
    res.status(500).json({ message: "Failed to fetch placement." });
  }
});

// POST /api/placements  (admin only - create drive)
router.post(
  "/",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const placement = await Placement.create({
        ...req.body,
        createdBy: req.user.id,
      });
      res.status(201).json(placement);
    } catch (err) {
      console.error("Create placement error:", err.message);
      res.status(500).json({ message: "Failed to create placement." });
    }
  }
);

// PUT /api/placements/:id  (admin only - update drive)
router.put(
  "/:id",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const placement = await Placement.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
      );
      if (!placement) {
        return res.status(404).json({ message: "Placement not found." });
      }
      res.json(placement);
    } catch (err) {
      console.error("Update placement error:", err.message);
      res.status(500).json({ message: "Failed to update placement." });
    }
  }
);

// DELETE /api/placements/:id  (admin only - delete drive)
router.delete(
  "/:id",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const placement = await Placement.findByIdAndDelete(req.params.id);
      if (!placement) {
        return res.status(404).json({ message: "Placement not found." });
      }
      res.json({ message: "Placement deleted successfully." });
    } catch (err) {
      console.error("Delete placement error:", err.message);
      res.status(500).json({ message: "Failed to delete placement." });
    }
  }
);

// POST /api/placements/:id/apply  (student applies)
router.post(
  "/:id/apply",
  protect,
  requireRole("student"),
  async (req, res) => {
    try {
      const placementId = req.params.id;

      const placement = await Placement.findById(placementId);
      if (!placement) {
        return res.status(404).json({ message: "Placement not found." });
      }

      const application = await Application.create({
        placement: placementId,
        student: req.user.id,
      });

      res.status(201).json(application);
    } catch (err) {
      if (err.code === 11000) {
        return res
          .status(400)
          .json({ message: "You have already applied for this placement." });
      }
      console.error("Apply placement error:", err.message);
      res.status(500).json({ message: "Failed to apply for placement." });
    }
  }
);

// GET /api/placements/:id/applications  (admin only - list applicants)
router.get(
  "/:id/applications",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const applications = await Application.find({
        placement: req.params.id,
      })
        .populate("student", "name email rollNumber branch cgpa")
        .sort({ createdAt: -1 });

      res.json(applications);
    } catch (err) {
      console.error("List applications error:", err.message);
      res.status(500).json({ message: "Failed to fetch applications." });
    }
  }
);

module.exports = router;
