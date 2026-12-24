
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const CATEGORIES = ["JavaScript", "React", "Node", "MongoDB"];

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const key = `${q}|${category}`;

  const [text, setText] = useState(q);
  const [response, setResponse] = useState({
    key: "",
    data: [],
    error: false,
  });

  const loading = response.key !== key;

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (q) params.set("q", q);
    if (category) params.set("category", category);

    fetch(`${API_URL}/api/errors/search?${params}`, {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        setResponse({ key, data, error: false });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setResponse({ key, data: [], error: true });
        }
      });

    return () => controller.abort();
  }, [key, q, category]);

  const handleSubmit = (e) => {
    e.preventDefault();

    const next = {};

    if (text.trim()) next.q = text.trim();
    if (category) next.category = category;

    setSearchParams(next);
  };

  const handleCategory = (e) => {
    const next = {};

    if (q) next.q = q;
    if (e.target.value) next.category = e.target.value;

    setSearchParams(next);
  };

  return (
    <div>
      <h1>Search errors</h1>

      <form onSubmit={handleSubmit} className="search-form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type an error message, e.g. undefined"
        />

        <select value={category} onChange={handleCategory}>
          <option value="">All categories</option>

          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button type="submit">Search</button>
      </form>

      {loading && <p>Loading...</p>}

      {!loading && response.error && (
        <p className="error">
          Could not reach the API. Is the server running?
        </p>
      )}

      {!loading && !response.error && response.data.length === 0 && (
        <p>No errors found.</p>
      )}

      <ul className="results">
        {!loading &&
          response.data.map((entry) => (
            <li key={entry._id} className="card">
              <span className="badge">{entry.category}</span>

              <h3>
                <Link to={`/errors/${entry._id}`}>
                  {entry.message}
                </Link>
              </h3>

              <p>{entry.meaning}</p>
            </li>
          ))}
      </ul>
    </div>
  );
}

export default SearchPage;
