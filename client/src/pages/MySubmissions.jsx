import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

export default function MySubmissions() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const approvedCount = entries.filter((entry) => entry.status === "approved").length;
  const pendingCount = entries.filter((entry) => entry.status === "pending").length;
  const rejectedCount = entries.filter((entry) => entry.status === "rejected").length;

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/api/errors/mine`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Could not load submissions");
        }
        return data;
      })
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

  return (
    <section className="submissions-page">
      <header className="page-hero submissions-hero">
        <div>
          <span className="mono-label">02 / Contributions</span>
          <h1>My submissions</h1>
          <p>Track, edit, and add the error fixes you share.</p>
        </div>
        <Link className="page-action" to="/add"><span aria-hidden="true">＋</span> New entry</Link>
      </header>

      <div className="library-layout">
        <section className="submission-entries-section">
          <div className="entry-list-heading separate-list-heading">
            <h2>Your entries <span className="count-chip">{entries.length}</span></h2>
            <span className="mono-label">Actions</span>
          </div>
          {loading && <p className="loading-state">Loading your submissions...</p>}
          {error && <p className="empty-state error">{error}</p>}
          {!loading && !error && entries.length === 0 && (
            <p className="empty-state">You have not submitted any entries yet.</p>
          )}

          <ul className="submission-entry-list">
            {entries.map((entry) => (
              <li key={entry._id} className="submission-entry-card">
                <div>
                  <div className="entry-badges">
                    <span className={`badge category-${entry.category.toLowerCase()}`}>{entry.category}</span>
                    <span className={`badge status-badge status-${entry.status}`}>✓&nbsp; {entry.status}</span>
                  </div>
                  <h3>{entry.message}</h3>
                  <p>{entry.meaning}</p>
                </div>
                <Link className="quiet-action" to={`/edit/${entry._id}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20z" /></svg>
                  Edit
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <aside className="side-summary">
          <span className="summary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M6 4h12v16H6zM9 8h6M9 12h6M9 16h6" /></svg>
          </span>
          <span className="mono-label">Review status</span>
          <strong className="summary-number">{String(approvedCount).padStart(2, "0")}</strong>
          <b>Approved submissions</b>
          <p>{approvedCount === entries.length && entries.length > 0
            ? "Both of your submissions have been approved."
            : `${pendingCount} pending · ${rejectedCount} needs changes`}</p>
          <ul>
            <li><span>Approved</span><span>{String(approvedCount).padStart(2, "0")}</span></li>
            <li><span>Pending</span><span>{String(pendingCount).padStart(2, "0")}</span></li>
            <li><span>Rejected</span><span>{String(rejectedCount).padStart(2, "0")}</span></li>
          </ul>
        </aside>
      </div>
    </section>
  );
}
