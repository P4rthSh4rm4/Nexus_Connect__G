// backend/src/controllers/quiz.controller.js
const Quiz = require("../models/Quiz");

/**
 * GET /api/quiz/categories
 * Returns distinct categories with counts.
 */
exports.getCategories = async (req, res, next) => {
  try {
    const agg = await Quiz.aggregate([
      {
        $group: {
          _id: "$category",
          questionCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    const categories = agg.map((c) => ({
      id: c._id,
      name:
        c._id && c._id.length
          ? c._id
              .split("_")
              .map((s) => s[0].toUpperCase() + s.slice(1))
              .join(" ")
          : "General",
      description: "",
      questionCount: c.questionCount,
    }));

    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/quiz?category=...
 * Returns questions for a category.
 */
exports.getQuestions = async (req, res, next) => {
  try {
    const { category } = req.query;

    if (!category) {
      return res.status(400).json({ message: "category query is required." });
    }

    const questions = await Quiz.find({ category })
      .select("question options correctIndex category")
      .limit(25);

    const mapped = questions.map((q) => ({
      id: q._id,
      question: q.question,
      text: q.question,
      options: q.options,
      correctIndex: q.correctIndex, // not used on frontend, but available
      category: q.category,
    }));

    res.json({ questions: mapped });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/quiz/submit
 * Body: { category, answers: [{ questionId, selectedIndex }] }
 * Returns score and total.
 */
exports.submitQuiz = async (req, res, next) => {
  try {
    const { category, answers } = req.body;

    if (!category || !Array.isArray(answers) || !answers.length) {
      return res
        .status(400)
        .json({ message: "category and answers array are required." });
    }

    const ids = answers
      .map((a) => a.questionId)
      .filter((id) => !!id);

    const questions = await Quiz.find({ _id: { $in: ids } }).select(
      "_id correctIndex"
    );

    const correctMap = new Map();
    questions.forEach((q) => {
      correctMap.set(String(q._id), q.correctIndex);
    });

    let score = 0;
    answers.forEach((a) => {
      const key = String(a.questionId);
      if (
        correctMap.has(key) &&
        typeof a.selectedIndex === "number" &&
        a.selectedIndex === correctMap.get(key)
      ) {
        score += 1;
      }
    });

    const total = answers.length;

    // Optional: store user attempt later using req.user

    res.json({ score, total });
  } catch (err) {
    next(err);
  }
};
