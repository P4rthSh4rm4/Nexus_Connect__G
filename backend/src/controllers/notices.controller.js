// backend/src/controllers/notices.controller.js
const Notice = require("../models/Notice");

// GET /api/notices
// Optional filters: ?category=placement&limit=20
exports.getNotices = async (req, res, next) => {
  try {
    const { category, limit } = req.query;

    const query = {};
    if (category) {
      query.category = category.toLowerCase();
    }

    const lim = Number(limit) || 50;

    const notices = await Notice.find(query)
      .sort({ createdAt: -1 })
      .limit(lim);

    res.json({ notices });
  } catch (err) {
    next(err);
  }
};

// POST /api/notices
// Used by placement_notice.html to create placement category notices
exports.createNotice = async (req, res, next) => {
  try {
    const { title, description, category, deadline, tags } = req.body;

    if (!title || !description) {
      return res
        .status(400)
        .json({ message: "Title and description are required." });
    }

    const notice = await Notice.create({
      title,
      description,
      category: (category || "general").toLowerCase(),
      deadline: deadline || undefined,
      tags: Array.isArray(tags)
        ? tags
        : (tags || "")
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean),
      createdBy: req.user ? req.user.id : undefined,
    });

    res.status(201).json({ notice });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/notices/:id
// Used by placement_notice.html delete button
exports.deleteNotice = async (req, res, next) => {
  try {
    const { id } = req.params;

    const notice = await Notice.findById(id);
    if (!notice) {
      return res.status(404).json({ message: "Notice not found." });
    }

    // If you want role-based control, enforce here:
    // if (!req.user || (req.user.role !== "admin" && req.user.role !== "placement")) { ... }

    await notice.deleteOne();

    res.json({ message: "Notice deleted." });
  } catch (err) {
    next(err);
  }
};
