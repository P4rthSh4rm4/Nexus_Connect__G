// backend/src/models/Quiz.js
const mongoose = require("mongoose");

const optionSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: true,
      trim: true,
    },
    isCorrect: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    questionText: {
      type: String,
      required: true,
      trim: true,
    },
    options: {
      type: [optionSchema],
      validate: v => Array.isArray(v) && v.length >= 2,
    },
    marks: {
      type: Number,
      default: 1,
    },
  },
  { _id: false }
);

const quizSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },
    description: {
      type: String,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // typically faculty/admin
      required: true,
    },
    questions: {
      type: [questionSchema],
      validate: v => Array.isArray(v) && v.length > 0,
    },
    durationMinutes: {
      type: Number,
      default: 30,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    startsAt: {
      type: Date,
    },
    endsAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Helper to compute total marks
quizSchema.methods.getTotalMarks = function () {
  return this.questions.reduce((sum, q) => sum + (q.marks || 0), 0);
};

module.exports = mongoose.model("Quiz", quizSchema);
