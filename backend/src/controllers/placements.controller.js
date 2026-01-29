// backend/src/controllers/placements.controller.js
const Placement = require("../models/Placement");
const Application = require("../models/Application");
const User = require("../models/User");

/**
 * GET /api/placements
 * Public/student view – list drives with optional filters:
 *   ?status=open&mode=on-campus
 */
exports.getPlacements = async (req, res, next) => {
  try {
    const { status, mode } = req.query;
    const query = {};

    if (status) query.status = status.toLowerCase();      // open, upcoming, closed
    if (mode) query.type = mode.toLowerCase();            // on-campus, off-campus

    const placements = await Placement.find(query).sort({ lastDateToApply: 1 });
    res.json({ placements });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/placements
 * Admin / placement cell creates a new drive.
 */
exports.createPlacement = async (req, res, next) => {
  try {
    const {
      title,
      companyName,
      description,
      requirements,
      status,
      type,
      lastDateToApply,
      tags,
      salaryRange,
    } = req.body;

    if (!title || !companyName) {
      return res
        .status(400)
        .json({ message: "Title and companyName are required." });
    }

    const placement = await Placement.create({
      title,
      companyName,
      description,
      requirements,
      status: (status || "open").toLowerCase(),
      type: (type || "on-campus").toLowerCase(),
      lastDateToApply: lastDateToApply || undefined,
      tags,
      salaryRange,
      createdBy: req.user ? req.user.id : undefined,
    });

    res.status(201).json({ placement });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/placements/:id/apply
 * Student applies to a placement drive.
 */
exports.applyToPlacement = async (req, res, next) => {
  try {
    const placementId = req.params.id;
    const userId = req.user && req.user.id;

    if (!userId) {
      return res.status(401).json({ message: "Login required to apply." });
    }

    const placement = await Placement.findById(placementId);
    if (!placement) {
      return res.status(404).json({ message: "Placement drive not found." });
    }

    // Prevent duplicate applications
    const existing = await Application.findOne({
      placement: placementId,
      student: userId,
    });
    if (existing) {
      return res
        .status(409)
        .json({ message: "You have already applied for this drive." });
    }

    const app = await Application.create({
      placement: placementId,
      student: userId,
      status: "applied",
    });

    res.status(201).json({ application: app });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/placements/eligibility
 * Teacher view – list placement‑eligible students (place_teach.html).
 */
exports.getEligibilityList = async (req, res, next) => {
  try {
    // Basic example: final‑year students with cgpa >= 7
    const students = await User.find({
      role: "student",
      year: { $gte: 3 },
      cgpa: { $gte: 7 },
    }).select("name email branch year cgpa certificates projects points");

    const mapped = students.map((s) => ({
      id: s._id,
      name: s.name,
      email: s.email,
      branch: s.branch,
      year: s.year,
      cgpa: s.cgpa,
      certs: s.certificates || 0,
      projects: s.projects || 0,
      points: s.points || 0,
      eligibilityStatus:
        s.cgpa >= 8 ? "eligible" : s.cgpa >= 7 ? "borderline" : "ineligible",
    }));

    res.json({ students: mapped });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/placements/refer
 * Teacher sends a referral for a student (place_teach.html).
 */
exports.sendReferral = async (req, res, next) => {
  try {
    const { studentEmail } = req.body;
    if (!studentEmail) {
      return res.status(400).json({ message: "studentEmail is required." });
    }

    const student = await User.findOne({
      email: studentEmail.toLowerCase(),
      role: "student",
    });
    if (!student) {
      return res.status(404).json({ message: "Student not found." });
    }

    // Here you could create a Referral document or push into Placement/Student.
    // For now we just acknowledge.
    res.json({ message: "Referral recorded for placement cell review." });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/placements/meetings
 * Placement meetings (placement_meet.html).
 */
exports.getMeetings = async (req, res, next) => {
  try {
    const placementDocs = await Placement.find({
      "meetings.0": { $exists: true },
    }).select("companyName meetings");

    // Flatten to simple array for the frontend
    const meetings = [];
    placementDocs.forEach((p) => {
      (p.meetings || []).forEach((m) => {
        meetings.push({
          _id: m._id,
          placementId: p._id,
          title: m.title,
          company: m.company || p.companyName,
          date: m.date,
          time: m.time,
          mode: m.mode,
          location: m.location,
          description: m.description,
        });
      });
    });

    res.json({ meetings });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/placements/meetings
 * Add a meeting under a generic "placement" container doc or per‑company.
 */
exports.createMeeting = async (req, res, next) => {
  try {
    const { title, company, date, time, mode, location, description } = req.body;

    if (!title || !company || !date || !time) {
      return res
        .status(400)
        .json({ message: "Title, company, date and time are required." });
    }

    // Find or create a Placement doc used as container for meetings of this company
    let placement = await Placement.findOne({ companyName: company });
    if (!placement) {
      placement = await Placement.create({
        title: `${company} Placement`,
        companyName: company,
        status: "upcoming",
        type: "on-campus",
      });
    }

    placement.meetings = placement.meetings || [];
    placement.meetings.push({
      title,
      company,
      date,
      time,
      mode,
      location,
      description,
    });
    await placement.save();

    const meeting = placement.meetings[placement.meetings.length - 1];

    res.status(201).json({ meeting });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/placements/meetings/:id
 * Remove a meeting from any placement doc.
 */
exports.deleteMeeting = async (req, res, next) => {
  try {
    const { id } = req.params;

    const placement = await Placement.findOne({ "meetings._id": id });
    if (!placement) {
      return res.status(404).json({ message: "Meeting not found." });
    }

    placement.meetings = placement.meetings.filter(
      (m) => String(m._id) !== String(id)
    );
    await placement.save();

    res.json({ message: "Meeting deleted." });
  } catch (err) {
    next(err);
  }
};
