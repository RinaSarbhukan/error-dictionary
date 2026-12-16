// VALIDATE: checks req.body against a zod schema
const validate = (schema) => (req, res, next) => {
  const result = schema.safeParse(req.body);

  if (!result.success) {
    const errors = result.error.issues.map((issue) => ({
      field: issue.path.join("."),
      message: issue.message,
    }));
    return res.status(400).json({ message: "Validation failed", errors });
  }

  req.body = result.data; // cleaned data: trimmed, and unknown fields removed
  next();
};

module.exports = validate;