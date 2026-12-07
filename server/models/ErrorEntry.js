const mongoose = require("mongoose");

const errorSchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["JavaScript", "React", "Node", "MongoDB"],
    },
    meaning: { type: String, required: true },
    causes: [String],
    fix: { type: String, required: true },
    example: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("ErrorEntry", errorSchema);