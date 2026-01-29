// backend/src/controllers/projects.controller.js
const Project = require("../models/Project");

/**
 * GET /api/projects/my
 * Student: list own projects (projects_stud.html).
 */
exports.getMyProjects = async (req, res, next) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const projects = await Project.find({ owner: userId }).sort({
      createdAt: -1,
    });

    res.json({ projects });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/projects
 * Student: create new project.
 * Body: { title, description, techStack[], status }
 */
exports.createProject = async (req, res, next) => {
  try {
    const userId = req.user && req.user.id;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const { title, description, techStack, status } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required." });
    }

    const normalizedTech =
      Array.isArray(techStack) && techStack.length
        ? techStack
        : typeof techStack === "string"
        ? techStack
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

    const project = await Project.create({
      title,
      description,
      techStack: normalizedTech,
      status: status || "Draft",
      owner: userId,
      mentor: req.body.mentor || undefined,
    });

    res.status(201).json({ project });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/projects
 * Teacher: projects where current teacher is mentor.
 * Supports query ?mentor=my used by project_teach.html.
 */
exports.getProjectsForTeacher = async (req, res, next) => {
  try {
    const { mentor } = req.query;

    if (mentor === "my") {
      const teacherId = req.user && req.user.id;
      if (!teacherId) {
        return res.status(401).json({ message: "Unauthorized." });
      }

      const projects = await Project.find({ mentor: teacherId })
        .populate("owner", "name email branch year")
        .sort({ createdAt: -1 });

      return res.json({ projects });
    }

    // Fallback: all projects (admin use)
    const projects = await Project.find()
      .populate("owner", "name email branch year")
      .sort({ createdAt: -1 });

    res.json({ projects });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/projects/:id/status
 * Teacher: update project status (Under Review / Approved).
 * Body: { status }
 */
exports.updateProjectStatus = async (req, res, next) => {
  try {
    const teacherId = req.user && req.user.id;
    if (!teacherId) {
      return res.status(401).json({ message: "Unauthorized." });
    }

    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res
        .status(400)
        .json({ message: "Status is required (e.g., 'Under Review', 'Approved')." });
    }

    const project = await Project.findById(id);
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // Optional: enforce mentor ownership
    // if (String(project.mentor) !== String(teacherId)) { ... }

    project.status = status;
    await project.save();

    res.json({ project });
  } catch (err) {
    next(err);
  }
};
