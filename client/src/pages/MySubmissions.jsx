import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function MySubmissions() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
    <section>
      <h1>My Submissions</h1>
      <p><Link to="/add">Add a new entry</Link></p>

      {loading && <p>Loading your submissions...</p>}
      {error && <p className="error">{error}</p>}
      {!loading && !error && entries.length === 0 && (
        <p>You have not submitted any entries yet.</p>
      )}

      <ul className="submission-list">
        {entries.map((entry) => (
          <li key={entry._id} className="card submission-card">
            <div>
              <span className="badge">{entry.category}</span>{" "}
              <span className={`badge status-badge status-${entry.status}`}>
                {entry.status}
              </span>
              <h2>{entry.message}</h2>
            </div>
            <Link to={`/edit/${entry._id}`}>Edit</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
