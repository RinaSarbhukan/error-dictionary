import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import EntryForm from "../components/EntryForm.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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
      <h1>{id ? "Edit entry" : "Add an entry"}</h1>
      {loading && <p className="loading-state">Loading entry...</p>}
      {(error || saveError) && <p className="empty-state error">{error || saveError}</p>}

      {!loading && !error && (!id || entry) && (
        <EntryForm
          key={id || "new"}
          initialValues={id ? entry : null}
          onSubmit={handleSubmit}
          submitting={submitting}
          submitLabel={id ? "Save changes" : "Submit entry"}
        />
      )}

      <p><Link className="back-to-submissions" to="/my-submissions">Back to my submissions</Link></p>
    </section>
  );
}
