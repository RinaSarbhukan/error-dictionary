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
        <span className="entry-field-hint">Use the exact text shown in the console or logs.</span>
        <input
          name="message"
          value={values.message}
          onChange={handleChange}
          maxLength={300}
          placeholder="e.g. TypeError: Cannot read properties of undefined"
          required
        />
      </label>

      <label>
        Category
        <span className="entry-field-hint">Choose the technology this error belongs to.</span>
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
        <span className="entry-field-hint">Explain what the error means in plain language.</span>
        <textarea
          name="meaning"
          value={values.meaning}
          onChange={handleChange}
          maxLength={1000}
          required
          rows={4}
          placeholder="What is happening when this error appears?"
        />
      </label>

      <label>
        Causes (one per line)
        <span className="entry-field-hint">Put each likely cause on its own line.</span>
        <textarea
          name="causes"
          value={values.causes}
          onChange={handleChange}
          rows={4}
          placeholder={"The value is undefined\nThe variable is out of scope"}
        />
      </label>

      <label>
        Fix
        <span className="entry-field-hint">List the steps that resolve the issue.</span>
        <textarea
          name="fix"
          value={values.fix}
          onChange={handleChange}
          maxLength={2000}
          required
          rows={5}
          placeholder="Describe a practical fix..."
        />
      </label>

      <label>
        Example (optional)
        <span className="entry-field-hint">Add a short code example when it clarifies the fix.</span>
        <textarea
          name="example"
          value={values.example}
          onChange={handleChange}
          maxLength={3000}
          rows={4}
          placeholder="Optional code snippet"
        />
      </label>

      <button type="submit" disabled={submitting}>
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
