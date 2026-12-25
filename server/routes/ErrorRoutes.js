const express = require("express");
const mongoose = require("mongoose");
const ErrorEntry = require("../models/ErrorEntry");
const { protect, adminOnly } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createErrorSchema, reviewErrorSchema } = require("../Validators/Schemas");
const { z } = require("zod");

const router = express.Router();

const CATEGORIES = ["JavaScript", "React", "Node", "MongoDB"];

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

// READ the current user's submissions
router.get("/mine", protect, async (req, res, next) => {
  try {
    const entries = await ErrorEntry.find({ submittedBy: req.user.id });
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
      ...req.body,
      status: "pending",
      submittedBy: req.user.id,
    });

    res.status(201).json(entry);
  } catch (error) {
    next(error);
  }
});

// UPDATE an error (owner or admin)
router.put("/:id", protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const entry = await ErrorEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: "Entry not found" });
    }

    const isOwner = entry.submittedBy?.equals(req.user.id);
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not your entry" });
    }

    const data = createErrorSchema.parse(req.body);
    Object.assign(entry, data);
    if (req.user.role !== "admin") {
      entry.status = "pending";
    }
    await entry.save();

    res.status(200).json(entry);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        message: "Validation failed",
        errors: error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }
    next(error);
  }
});

// REVIEW a pending error (admin only)
router.patch(
  "/:id/status",
  protect,
  adminOnly,
  validate(reviewErrorSchema),
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ message: "Invalid id" });
      }

      const entry = await ErrorEntry.findOneAndUpdate(
        { _id: req.params.id, status: "pending" },
        { status: req.body.status },
        { returnDocument: "after" }
      );
      if (!entry) {
        return res.status(404).json({ message: "No pending entry found" });
      }

      res.status(200).json(entry);
    } catch (error) {
      next(error);
    }
  }
);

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