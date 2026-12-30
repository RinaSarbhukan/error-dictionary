import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";

export default function SavedPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuth();
  const filteredEntries = entries.filter((entry) =>
    `${entry.message} ${entry.meaning} ${entry.category}`.toLowerCase().includes(query.toLowerCase())
  );
  const categoryCounts = entries.reduce((counts, entry) => {
    counts[entry.category] = (counts[entry.category] || 0) + 1;
    return counts;
  }, {});

  useEffect(() => {
    const controller = new AbortController();

    apiFetch("/api/bookmarks", { signal: controller.signal })
      .then(setEntries)
      .catch((err) => {
        if (err.name === "AbortError") return;

        if (err.status === 401) {
          setAuth({ user: null, checking: false });
          navigate("/login", {
            replace: true,
            state: {
              from: location,
              message: "Please log in to save errors.",
            },
          });
          return;
        }

        setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [navigate, location, setAuth]);

  async function handleRemove(id) {
    try {
      await apiFetch(`/api/bookmarks/${id}`, { method: "DELETE" });
      setEntries((current) => current.filter((entry) => entry._id !== id));
    } catch (err) {
      if (err.status === 401) {
        setAuth({ user: null, checking: false });
        navigate("/login", {
          replace: true,
          state: {
            from: location,
            message: "Please log in to save errors.",
          },
        });
        return;
      }

      setError(err.message);
    }
  }

  return (
    <section className="saved-page">
      <header className="page-hero saved-hero">
        <div>
          <span className="mono-label">03 / Personal library</span>
          <h1>Saved errors</h1>
          <p>Keep the errors you want to revisit in one place.</p>
        </div>
        <label className="saved-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search saved..."
            aria-label="Search saved errors"
          />
        </label>
      </header>

      <div className="library-layout">
        <section className="saved-entries-section">
          <div className="entry-list-heading separate-list-heading">
            <h2>Saved entries <span className="count-chip">{entries.length}</span></h2>
            <span className="mono-label">Actions</span>
          </div>
          {loading && <p className="loading-state">Loading saved errors...</p>}
          {error && <p className="empty-state error">{error}</p>}
          {!loading && !error && entries.length === 0 && (
            <p className="empty-state">You have not saved any errors yet.</p>
          )}
          {!loading && !error && entries.length > 0 && filteredEntries.length === 0 && (
            <p className="empty-state">No saved errors match that search.</p>
          )}

          <ul className="saved-entry-list">
            {filteredEntries.map((entry) => (
              <li key={entry._id} className="saved-entry-card">
                <div>
                  <span className={`badge category-${entry.category.toLowerCase()}`}>{entry.category}</span>
                  <h3><Link to={`/errors/${entry._id}`}>{entry.message}</Link></h3>
                </div>
                <button type="button" className="quiet-action" onClick={() => handleRemove(entry._id)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" />
                  </svg>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </section>

        <aside className="side-summary">
          <span className="summary-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M7 4h10v16l-5-3-5 3z" /></svg>
          </span>
          <span className="mono-label">Your library</span>
          <strong className="summary-number">{String(entries.length).padStart(2, "0")}</strong>
          <b>Saved errors</b>
          <p>A quick reference for errors you’ve bookmarked.</p>
          <ul>
            {Object.entries(categoryCounts).map(([category, count]) => (
              <li key={category}><span>{category}</span><span>{String(count).padStart(2, "0")}</span></li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
