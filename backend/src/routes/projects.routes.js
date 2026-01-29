// backend/src/routes/projects.routes.js
const express = require("express");
const Project = require("../models/Project");
const { protect, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

// GET /api/projects  (public list or you can add protect)
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("owner", "name email")
      .populate("collaborators", "name email")
      .sort({ createdAt: -1 });

    res.json(projects);
  } catch (err) {
    console.error("Get projects error:", err.message);
    res.status(500).json({ message: "Failed to fetch projects." });
  }
});

// GET /api/projects/my  (logged-in student's projects)
router.get("/my", protect, requireRole("student"), async (req, res) => {
  try {
    const projects = await Project.findByOwner(req.user.id).populate(
      "collaborators",
      "name email"
    );
    res.json(projects);
  } catch (err) {
    console.error("Get my projects error:", err.message);
    res.status(500).json({ message: "Failed to fetch your projects." });
  }
});

// POST /api/projects  (student creates project)
router.post("/", protect, requireRole("student"), async (req, res) => {
  try {
    const { title, description, techStack, repoLink, liveLink, collaborators } =
      req.body;

    const project = await Project.create({
      title,
      description,
      techStack,
      repoLink,
      liveLink,
      collaborators,
      owner: req.user.id,
    });

    res.status(201).json(project);
  } catch (err) {
    console.error("Create project error:", err.message);
    res.status(500).json({ message: "Failed to create project." });
  }
});

// PUT /api/projects/:id  (owner only)
router.put("/:id", protect, requireRole("student"), async (req, res) => {
  try {
    const project = await Project.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!project) {
      return res
        .status(404)
        .json({ message: "Project not found or not owned by you." });
    }

    res.json(project);
  } catch (err) {
    console.error("Update project error:", err.message);
    res.status(500).json({ message: "Failed to update project." });
  }
});

// DELETE /api/projects/:id  (owner only)
router.delete("/:id", protect, requireRole("student"), async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id,
    });

    if (!project) {
      return res
        .status(404)
        .json({ message: "Project not found or not owned by you." });
    }

    res.json({ message: "Project deleted successfully." });
  } catch (err) {
    console.error("Delete project error:", err.message);
    res.status(500).json({ message: "Failed to delete project." });
  }
});

module.exports = router;
