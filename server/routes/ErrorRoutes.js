const express = require("express");
const mongoose = require("mongoose");
const ErrorEntry = require("../models/ErrorEntry");
const { protect, adminOnly } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createErrorSchema, updateErrorSchema } = require("../Validators/Schemas");

const router = express.Router();

const CATEGORIES = ["JavaScript", "React", "Node", "MongoDB"];

// Allow only permitted fields from user input
const pickFields = (body = {}) => {
  const data = {};
  ["message", "category", "meaning", "causes", "fix", "example"].forEach((key) => {
    if (body[key] !== undefined) {
      data[key] = body[key];
    }
  });
  return data;
};

// READ all approved errors (public)
router.get("/", async (req, res, next) => {
  try {
    const entries = await ErrorEntry.find({ status: "approved" });
    res.status(200).json(entries);
  } catch (error) {
    next(error);
  }
});

// SEARCH approved errors (public)
router.get("/search", async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim();
    const category = String(req.query.category || "").trim();
    const filter = { status: "approved" };

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "Invalid category" });
      }
      filter.category = category;
    }

    if (!q) {
      const entries = await ErrorEntry.find(filter);
      return res.status(200).json(entries);
    }

    filter.$text = { $search: q };
    const entries = await ErrorEntry.find(filter, {
      score: { $meta: "textScore" },
    }).sort({ score: { $meta: "textScore" } });

    res.status(200).json(entries);
  } catch (error) {
    next(error);
  }
});

// READ pending errors (admin only)
router.get("/pending", protect, adminOnly, async (req, res, next) => {
  try {
    const entries = await ErrorEntry.find({ status: "pending" });
    res.status(200).json(entries);
  } catch (error) {
    next(error);
  }
});

// READ one approved error (public)
router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const entry = await ErrorEntry.findOne({ _id: req.params.id, status: "approved" });
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }

    res.status(200).json(entry);
  } catch (error) {
    next(error);
  }
});

// CREATE an error (logged-in users)
router.post("/", protect, validate(createErrorSchema), async (req, res, next) => {
  try {
    const entry = await ErrorEntry.create({
      ...pickFields(req.body),
      status: "pending",
      submittedBy: req.user._id,
    });

    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

// UPDATE an error (owner or admin)
router.put("/:id", protect, validate(updateErrorSchema), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const entry = await ErrorEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }

    const isOwner = entry.submittedBy && entry.submittedBy.equals(req.user._id);
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only edit your own entries" });
    }

    Object.assign(entry, pickFields(req.body));
    await entry.save();

    res.status(200).json(entry);
  } catch (error) {
    next(error);
  }
});

// APPROVE an error (admin only)
router.patch("/:id/approve", protect, adminOnly, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const entry = await ErrorEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }

    entry.status = "approved";
    await entry.save();

    res.status(200).json({ message: "Entry approved successfully", entry });
  } catch (error) {
    next(error);
  }
});

// DELETE an error (admin only)
router.delete("/:id", protect, adminOnly, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const entry = await ErrorEntry.findByIdAndDelete(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }

    res.status(200).json({ message: "Entry deleted" });
  } catch (error) {
    next(error);
  }
});

module.exports = router;