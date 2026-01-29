// backend/src/routes/quiz.routes.js
const express = require("express");
const Quiz = require("../models/Quiz");
const { protect, requireRole } = require("../middleware/auth.middleware");

const router = express.Router();

// GET /api/quizzes  (public or protected as you like)
router.get("/", async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.json(quizzes);
  } catch (err) {
    console.error("Get quizzes error:", err.message);
    res.status(500).json({ message: "Failed to fetch quizzes." });
  }
});

// GET /api/quizzes/:id  (quiz details)
router.get("/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate(
      "createdBy",
      "name email"
    );
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    res.json(quiz);
  } catch (err) {
    console.error("Get quiz error:", err.message);
    res.status(500).json({ message: "Failed to fetch quiz." });
  }
});

// POST /api/quizzes  (admin/faculty create quiz)
router.post(
  "/",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const quiz = await Quiz.create({
        ...req.body,
        createdBy: req.user.id,
      });
      res.status(201).json(quiz);
    } catch (err) {
      console.error("Create quiz error:", err.message);
      res.status(500).json({ message: "Failed to create quiz." });
    }
  }
);

// PUT /api/quizzes/:id  (admin/faculty update quiz)
router.put(
  "/:id",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found." });
      }
      res.json(quiz);
    } catch (err) {
      console.error("Update quiz error:", err.message);
      res.status(500).json({ message: "Failed to update quiz." });
    }
  }
);

// DELETE /api/quizzes/:id  (admin/faculty delete quiz)
router.delete(
  "/:id",
  protect,
  requireRole("admin"),
  async (req, res) => {
    try {
      const quiz = await Quiz.findByIdAndDelete(req.params.id);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found." });
      }
      res.json({ message: "Quiz deleted successfully." });
    } catch (err) {
      console.error("Delete quiz error:", err.message);
      res.status(500).json({ message: "Failed to delete quiz." });
    }
  }
);

/**
 * Example submission route (optional):
 * expects: { answers: [{ questionIndex: Number, optionIndex: Number }] }
 * calculates score based on isCorrect flags.
 */

router.post(
  "/:id/submit",
  protect,
  requireRole("student"),
  async (req, res) => {
    try {
      const quiz = await Quiz.findById(req.params.id);
      if (!quiz) {
        return res.status(404).json({ message: "Quiz not found." });
      }

      const { answers } = req.body;
      let score = 0;
      const total = quiz.getTotalMarks();

      if (Array.isArray(answers)) {
        answers.forEach(ans => {
          const q = quiz.questions[ans.questionIndex];
          if (!q) return;
          const opt = q.options[ans.optionIndex];
          if (opt && opt.isCorrect) {
            score += q.marks || 0;
          }
        });
      }

      res.json({
        quizId: quiz._id,
        score,
        totalMarks: total,
      });
    } catch (err) {
      console.error("Submit quiz error:", err.message);
      res.status(500).json({ message: "Failed to submit quiz." });
    }
  }
);

module.exports = router;
