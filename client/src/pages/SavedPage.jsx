import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";

export default function SavedPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuth();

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
      <h1>Saved errors</h1>
      {loading && <p className="loading-state">Loading saved errors...</p>}
      {error && <p className="empty-state error">{error}</p>}
      {!loading && !error && entries.length === 0 && (
        <p className="empty-state">You have not saved any errors yet.</p>
      )}

      <ul className="submission-list">
        {entries.map((entry) => (
          <li key={entry._id} className="card submission-card">
            <div>
              <span className={`badge category-${entry.category.toLowerCase()}`}>
                {entry.category}
              </span>
              <h2>
                <Link to={`/errors/${entry._id}`}>{entry.message}</Link>
              </h2>
            </div>
            <button type="button" onClick={() => handleRemove(entry._id)}>
              Remove
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
