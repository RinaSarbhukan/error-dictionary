const { z } = require("zod");

const CATEGORIES = ["JavaScript", "React", "Node", "MongoDB"];

// A required piece of text: trimmed, not empty, not too long
const text = (label, max) =>
  z
    .string({ error: `${label} is required` })
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} is too long`);

const email = z
  .string({ error: "Email is required" })
  .trim()
  .toLowerCase()
  .email("Invalid email address");

const signupSchema = z.object({
  name: text("Name", 50),
  email,
  password: z
    .string({ error: "Password is required" })
    .min(8, "Password must be 8+ characters")
    .max(72, "Password is too long"),
});

const loginSchema = z.object({
  email,
  password: z.string({ error: "Password is required" }).min(1, "Password is required"),
});

const createErrorSchema = z.object({
  message: text("Message", 300),
  category: z.enum(CATEGORIES, {
    error: "Category must be JavaScript, React, Node or MongoDB",
  }),
  meaning: text("Meaning", 1000),
  causes: z.array(z.string().trim().min(1).max(300)).max(10).optional(),
  fix: text("Fix", 2000),
  example: z.string().max(3000).optional(),
});

const updateErrorSchema = createErrorSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    error: "Send at least one field to update",
  });

const reviewErrorSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

module.exports = {
  signupSchema,
  loginSchema,
  createErrorSchema,
  updateErrorSchema,
  reviewErrorSchema,
};