import { useEffect, useState } from "react";
import { apiFetch } from "../api";

export default function AdminPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/errors/pending", { signal: controller.signal })
      .then(setEntries)
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  async function review(id, status) {
    setReviewingId(id);
    setError("");

    try {
      await apiFetch(`/api/errors/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      setEntries((list) => list.filter((entry) => entry._id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setReviewingId(null);
    }
  }

  return (
    <section className="admin-page">
      <h1>Admin Review</h1>
      <p className="page-subtitle">Entries waiting for a decision</p>

      {loading && <p className="loading-state">Loading pending entries...</p>}
      {error && <p className="empty-state error" role="alert">{error}</p>}
      {!loading && !error && entries.length === 0 && (
        <p className="empty-state">There are no pending entries to review.</p>
      )}

      <ul className="submission-list">
        {entries.map((entry) => (
          <li key={entry._id} className="card submission-card admin-card">
            <div>
              <span className={`badge category-${entry.category.toLowerCase()}`}>
                {entry.category}
              </span>
              <h2>{entry.message}</h2>
              <p>{entry.meaning}</p>
            </div>
            <div className="admin-actions">
              <button
                type="button"
                disabled={reviewingId !== null}
                onClick={() => review(entry._id, "approved")}
              >
                Approve
              </button>
              <button
                type="button"
                className="reject-button"
                disabled={reviewingId !== null}
                onClick={() => review(entry._id, "rejected")}
              >
                Reject
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
