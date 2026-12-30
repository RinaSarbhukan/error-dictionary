import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EntryForm from "../components/EntryForm.jsx";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

export default function EntryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loadedEntry, setLoadedEntry] = useState({
    id: null,
    entry: null,
    error: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!id) return undefined;

    const controller = new AbortController();

    fetch(`${API_URL}/api/errors/mine`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Could not load this entry");
        }
        return data;
      })
      .then((entries) => {
        const ownedEntry = entries.find((item) => item._id === id);
        if (!ownedEntry) {
          throw new Error("Entry not found in your submissions");
        }
        setLoadedEntry({ id, entry: ownedEntry, error: "" });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setLoadedEntry({ id, entry: null, error: err.message });
        }
      });

    return () => controller.abort();
  }, [id]);

  const loading = Boolean(id) && loadedEntry.id !== id;
  const entry = id && loadedEntry.id === id ? loadedEntry.entry : null;
  const error = id && loadedEntry.id === id ? loadedEntry.error : "";

  async function handleSubmit(values) {
    setSubmitting(true);
    setSaveError("");

    try {
      const res = await fetch(
        id ? `${API_URL}/api/errors/${id}` : `${API_URL}/api/errors`,
        {
          method: id ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(values),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Could not save this entry");
      }
      navigate("/my-submissions");
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="entry-page">
      <header className="page-hero entry-hero">
        <div>
          <span className="mono-label">{id ? "05 / Edit contribution" : "04 / Contribute"}</span>
          <h1>{id ? "Edit entry" : "Add a new entry"}</h1>
          <p>Share a clear explanation that helps another developer move forward.</p>
        </div>
        <Link className="back-to-submissions" to="/my-submissions">Back to my submissions</Link>
      </header>

      <div className="entry-workspace">
        <div className="entry-form-column">
          {loading && <p className="loading-state">Loading entry...</p>}
          {(error || saveError) && <p className="empty-state error" role="alert">{error || saveError}</p>}

          {!loading && !error && (!id || entry) && (
            <EntryForm
              key={id || "new"}
              initialValues={id ? entry : null}
              onSubmit={handleSubmit}
              submitting={submitting}
              submitLabel={id ? "Save changes" : "Submit entry"}
            />
          )}
        </div>

        <aside className="entry-guidance">
          <span className="summary-icon" aria-hidden="true">✦</span>
          <span className="mono-label">Writing guide</span>
          <h2>Make it useful</h2>
          <ol>
            <li><span>01</span>Use the exact error message.</li>
            <li><span>02</span>Explain the cause in plain language.</li>
            <li><span>03</span>Give a fix someone can follow.</li>
          </ol>
          <p>{id
            ? "Keep the details accurate and easy to scan."
            : "New entries are reviewed before they appear in search."}</p>
        </aside>
      </div>
    </section>
  );
}
