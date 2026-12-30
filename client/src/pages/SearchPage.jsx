
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");
const CATEGORIES = ["JavaScript", "React", "Node", "MongoDB"];
const PAGE_SIZE = 10;

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const requestedPage = Number.parseInt(searchParams.get("page") || "1", 10);
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? requestedPage
    : 1;
  const key = `${q}|${category}`;

  const [text, setText] = useState(q);
  const [response, setResponse] = useState({
    key: "",
    data: [],
    error: false,
  });

  const loading = response.key !== key;
  const pageCount = Math.ceil(response.data.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(pageCount, 1));
  const firstResult = (currentPage - 1) * PAGE_SIZE;
  const visibleEntries = response.data.slice(firstResult, firstResult + PAGE_SIZE);
  const isLanding = !q && !category;
  const trendingEntries = response.data.slice(0, 3);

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
    const selectedCategory = e.currentTarget.value;
    const next = {};

    if (q) next.q = q;
    if (selectedCategory) next.category = selectedCategory;

    setSearchParams(next);
  };

  const handlePageChange = (nextPage) => {
    const next = {};

    if (q) next.q = q;
    if (category) next.category = category;
    if (nextPage > 1) next.page = String(nextPage);

    setSearchParams(next);
  };

  return (
    <div className={`search-page${isLanding ? " landing" : ""}`}>
      <header className="search-hero">
        <div className="search-hero-main">
          <div className="search-hero-copy">
            <span className="mono-label">01 / Developer utility</span>
            <h1>Error Dictionary</h1>
            <p className="search-subtitle">Look up an error, find the fix instantly.</p>

            <form onSubmit={handleSubmit} className="search-form">
              <span className="search-form-icon" aria-hidden="true">⌕</span>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Search errors or keywords..."
                aria-label="Search error messages"
              />
              <button type="submit"><span>Search</span><span aria-hidden="true">→</span></button>
            </form>
          </div>
        </div>
      </header>

      <div className="technology-filter-row">
        <span className="mono-label">Technology</span>
        <div className="category-filters" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={!category ? "selected" : ""}
              value=""
              aria-pressed={!category}
              onClick={handleCategory}
            >
              All
            </button>
            {CATEGORIES.map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "selected" : ""}
                value={item}
                aria-pressed={category === item}
                onClick={handleCategory}
              >
                {item}
              </button>
            ))}
        </div>
      </div>

      {loading && <p className="loading-state">Searching the dictionary...</p>}

      {!loading && response.error && (
        <p className="empty-state error">
          Could not reach the API. Is the server running?
        </p>
      )}

      {!loading && !response.error && response.data.length === 0 && (
        <p className="empty-state">No errors found. Try a shorter message or a different category.</p>
      )}

      {!loading && !response.error && response.data.length > 0 && isLanding && (
        <section className="trending-section">
          <div className="section-heading">
            <div><h2>Trending errors</h2><p>Common errors developers are looking up.</p></div>
            <span className="mono-label">{String(trendingEntries.length).padStart(2, "0")} popular lookups</span>
          </div>
          <ul className="trending-grid">
            {trendingEntries.map((entry, index) => (
              <li key={entry._id} className="trending-card">
                <div className="trending-card-top">
                  <span className="mono-label">{String(index + 1).padStart(2, "0")}</span>
                  <span className={`badge category-${entry.category.toLowerCase()}`}>{entry.category}</span>
                </div>
                <h3>{entry.message}</h3>
                <p>{entry.meaning}</p>
                <Link to={`/errors/${entry._id}`}>View error <span aria-hidden="true">↗</span></Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!loading && !response.error && response.data.length > 0 && !isLanding && (
        <>
          <div className="results-meta"><span>Search results</span><span>{response.data.length} matches</span></div>
          <ul className="results">
            {visibleEntries.map((entry) => (
              <li key={entry._id} className="result-row">
                <span className={`category-dot category-${entry.category.toLowerCase()}`} aria-hidden="true" />
                <div className="result-copy">
                  <span className="result-category">{entry.category}</span>
                  <h3>
                    <Link to={`/errors/${entry._id}`}>{entry.message}</Link>
                  </h3>
                  <p>{entry.meaning}</p>
                </div>
                <Link
                  className="result-arrow"
                  to={`/errors/${entry._id}`}
                  aria-label={`View ${entry.message}`}
                >
                  ›
                </Link>
              </li>
            ))}
          </ul>

          {pageCount > 1 && (
            <nav className="pagination" aria-label="Search result pages">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
              >
                Previous
              </button>
              <div className="pagination-pages">
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    type="button"
                    className={pageNumber === currentPage ? "selected" : ""}
                    aria-current={pageNumber === currentPage ? "page" : undefined}
                    onClick={() => handlePageChange(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={currentPage === pageCount}
                onClick={() => handlePageChange(currentPage + 1)}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}

export default SearchPage;
