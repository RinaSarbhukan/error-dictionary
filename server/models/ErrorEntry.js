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
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

errorSchema.index(
  { message: "text", meaning: "text", causes: "text", fix: "text" },
  { weights: { message: 10, meaning: 5, causes: 2, fix: 1 }, name: "ErrorTextIndex" }
);

module.exports = mongoose.model("ErrorEntry", errorSchema);