// backend/src/models/Placement.js
const mongoose = require("mongoose");

const placementSchema = new mongoose.Schema(
  {
    companyName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    location: {
      type: String,
      trim: true,
    },
    package: {
      type: String, // e.g. "6 LPA"
      trim: true,
    },
    eligibilityCriteria: {
      type: String, // or make it structured later
      trim: true,
    },
    lastDateToApply: {
      type: Date,
      required: true,
    },
    driveDate: {
      type: Date,
    },
    branchEligibility: [
      {
        type: String, // e.g. "CSE", "ECE"
        trim: true,
      },
    ],
    minCGPA: {
      type: Number,
      default: 0,
    },
    maxBacklogsAllowed: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // TPO/admin
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Only active and not expired
placementSchema.statics.findOpen = function () {
  const now = new Date();
  return this.find({
    isActive: true,
    lastDateToApply: { $gte: now },
  }).sort({ createdAt: -1 });
};

module.exports = mongoose.model("Placement", placementSchema);
