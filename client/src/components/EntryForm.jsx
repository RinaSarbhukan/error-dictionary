import { useState } from "react";

const CATEGORIES = ["JavaScript", "React", "Node", "MongoDB"];

export default function EntryForm({
  initialValues,
  onSubmit,
  submitting,
  submitLabel,
}) {
  const [values, setValues] = useState(() => ({
    message: initialValues?.message || "",
    category: initialValues?.category || CATEGORIES[0],
    meaning: initialValues?.meaning || "",
    causes: Array.isArray(initialValues?.causes)
      ? initialValues.causes.join("\n")
      : "",
    fix: initialValues?.fix || "",
    example: initialValues?.example || "",
  }));

  function handleChange(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const causes = values.causes
      .split(/\r?\n/)
      .map((cause) => cause.trim())
      .filter(Boolean);

    onSubmit({
      message: values.message,
      category: values.category,
      meaning: values.meaning,
      causes,
      fix: values.fix,
      example: values.example,
    });
  }

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      <label>
        Error message
        <input
          name="message"
          value={values.message}
          onChange={handleChange}
          maxLength={300}
          required
        />
      </label>

      <label>
        Category
        <select
          name="category"
          value={values.category}
          onChange={handleChange}
          required
        >
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
      </label>

      <label>
        Meaning
        <textarea
          name="meaning"
          value={values.meaning}
          onChange={handleChange}
          maxLength={1000}
          required
          rows={4}
        />
      </label>

      <label>
        Causes (one per line)
        <textarea
          name="causes"
          value={values.causes}
          onChange={handleChange}
          rows={4}
        />
      </label>

      <label>
        Fix
        <textarea
          name="fix"
          value={values.fix}
          onChange={handleChange}
          maxLength={2000}
          required
          rows={5}
        />
      </label>

      <label>
        Example (optional)
        <textarea
          name="example"
          value={values.example}
          onChange={handleChange}
          maxLength={3000}
          rows={4}
        />
      </label>

      <button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
