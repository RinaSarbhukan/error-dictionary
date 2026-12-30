import { useEffect, useState } from "react";
import { apiFetch } from "../api";

export default function AdminPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewingId, setReviewingId] = useState(null);
  const [reviewingStatus, setReviewingStatus] = useState(null);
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
    setReviewingStatus(status);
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
      setReviewingStatus(null);
    }
  }

  return (
    <section className="admin-page">
      <header className="page-hero admin-hero">
        <div>
          <span className="mono-label">06 / Moderation</span>
          <h1>Admin review</h1>
          <p>Review community-submitted fixes before they reach the dictionary.</p>
        </div>
        <span className="admin-queue-count"><strong>{String(entries.length).padStart(2, "0")}</strong> pending</span>
      </header>

      <div className="admin-review-layout">
        <div className="admin-review-list">
          {loading && <p className="loading-state">Loading pending entries...</p>}
          {error && <p className="empty-state error" role="alert">{error}</p>}
          {!loading && !error && entries.length === 0 && (
            <p className="empty-state">There are no pending entries to review.</p>
          )}

          {entries.map((entry) => (
            <article key={entry._id} className="admin-review-card">
              <header className="review-card-header">
                <div className="entry-badges">
                  <span className={`badge category-${entry.category.toLowerCase()}`}>{entry.category}</span>
                  <span className="badge status-badge status-pending">Pending review</span>
                </div>
                <div className="admin-actions">
                  <button
                    type="button"
                    className="approve-button"
                    disabled={reviewingId !== null}
                    aria-label={`Approve ${entry.message}`}
                    onClick={() => review(entry._id, "approved")}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>
                    {reviewingId === entry._id && reviewingStatus === "approved" ? "Saving..." : "Approve"}
                  </button>
                  <button
                    type="button"
                    className="reject-button"
                    disabled={reviewingId !== null}
                    aria-label={`Reject ${entry.message}`}
                    onClick={() => review(entry._id, "rejected")}
                  >
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                    {reviewingId === entry._id && reviewingStatus === "rejected" ? "Saving..." : "Reject"}
                  </button>
                </div>
              </header>

              <h2>{entry.message}</h2>
              <p className="review-meaning">{entry.meaning}</p>

              <div className="review-content">
                {entry.causes?.length > 0 && (
                  <section>
                    <h3>Possible causes</h3>
                    <ul>{entry.causes.map((cause, index) => <li key={`${cause}-${index}`}>{cause}</li>)}</ul>
                  </section>
                )}
                <section>
                  <h3>Suggested fix</h3>
                  <p>{entry.fix}</p>
                </section>
                {entry.example && (
                  <section className="review-example">
                    <h3>Code example</h3>
                    <pre><code>{entry.example}</code></pre>
                  </section>
                )}
              </div>
            </article>
          ))}
        </div>

        <aside className="admin-review-summary">
          <span className="summary-icon" aria-hidden="true">✓</span>
          <span className="mono-label">Review queue</span>
          <strong className="summary-number">{String(entries.length).padStart(2, "0")}</strong>
          <b>{entries.length === 1 ? "Pending entry" : "Pending entries"}</b>
          <p>Approve clear, accurate fixes. Reject entries that need correction.</p>
          <div className="review-key">
            <span><i className="review-dot approve-dot" />Approved</span>
            <span><i className="review-dot reject-dot" />Rejected</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
