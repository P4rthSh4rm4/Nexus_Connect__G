// backend/src/models/Notice.js
const mongoose = require("mongoose");

const noticeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
    body: {
      type: String,
      required: true,
      trim: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // typically a TPO/admin user
      required: true,
    },
    audience: {
      type: String,
      enum: ["all", "students", "recruiters"],
      default: "all",
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Optionally, auto-hide expired notices in queries (if you use this pattern)
noticeSchema.statics.findActive = function () {
  const now = new Date();
  return this.find({
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gte: now } }],
  }).sort({ isPinned: -1, createdAt: -1 });
};

module.exports = mongoose.model("Notice", noticeSchema);
