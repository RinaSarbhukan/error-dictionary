const express = require("express");
const mongoose = require("mongoose");
const ErrorEntry = require("../models/ErrorEntry");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();

// SAVE an approved error
router.post("/:id", protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    const found = await ErrorEntry.exists({
      _id: req.params.id,
      status: "approved",
    });

    if (!found) {
      return res.status(404).json({ message: "Entry not found" });
    }

    await User.updateOne(
      { _id: req.user.id },
      { $addToSet: { bookmarks: req.params.id } }
    );

    res.status(200).json({ message: "Saved" });
  } catch (error) {
    next(error);
  }
});

// REMOVE an error from the current user's bookmarks
router.delete("/:id", protect, async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid id" });
    }

    await User.updateOne(
      { _id: req.user.id },
      { $pull: { bookmarks: req.params.id } }
    );

    res.status(200).json({ message: "Removed" });
  } catch (error) {
    next(error);
  }
});

// LIST the current user's approved bookmarks
router.get("/", protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).populate({
      path: "bookmarks",
      match: { status: "approved" },
    });

    res.status(200).json(user?.bookmarks || []);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
