
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import SaveButton from "../components/SaveButton.jsx";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

function ErrorDetailPage() {
  const { id } = useParams();

  const [response, setResponse] = useState({
    key: "",
    data: null,
    error: false,
  });

  const loading = response.key !== id;

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/api/errors/${id}`, {
      signal: controller.signal,
      credentials: "include",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        return res.json();
      })
      .then((data) => {
        setResponse({ key: id, data, error: false });
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setResponse({ key: id, data: null, error: true });
        }
      });

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return <p>Loading...</p>;
  }

  if (response.error || !response.data) {
    return (
      <div className="error-not-found">
        <h2>Error not found</h2>
        <p>Could not load this error. Please try again.</p>
        <Link className="back-to-search" to="/">Back to search</Link>
      </div>
    );
  }

  const error = response.data;

  return (
    <div className="error-detail-page">
      <Link className="back-to-search" to="/">Back to search</Link>

      <article className="error-detail-card">
        <header className="error-detail-hero">
          <div className="error-detail-heading">
            <span className="mono-label">Error reference</span>
            <span className={`tag category-${error.category.toLowerCase()}`}>
              {error.category}
            </span>
            <h1>{error.message}</h1>
          </div>
          <SaveButton id={error._id} />
        </header>

        <div className="error-detail-layout">
          <div className="error-detail-content">
            <section className="detail-section" id="meaning">
              <div className="detail-section-heading">
                <span className="detail-step">01</span>
                <div><h2>Meaning</h2><p>What this error indicates</p></div>
              </div>
              <p className="detail-copy">{error.meaning}</p>
            </section>

            <section className="detail-section" id="causes">
              <div className="detail-section-heading">
                <span className="detail-step">02</span>
                <div><h2>Why it happens</h2><p>Common causes to check</p></div>
              </div>
              <ol className="cause-list">
                {error.causes?.map((cause, index) => (
                  <li key={`${cause}-${index}`}>
                    <span className="cause-number">{String(index + 1).padStart(2, "0")}</span>
                    <span>{cause}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="detail-section detail-fix" id="fix">
              <div className="detail-section-heading">
                <span className="detail-step">03</span>
                <div><h2>How to fix it</h2><p>A practical next step</p></div>
              </div>
              <p className="detail-copy">{error.fix}</p>
            </section>

            <section className="detail-section detail-code" id="example">
              <div className="detail-section-heading">
                <span className="detail-step">04</span>
                <div><h2>Code example</h2><p>See the fix in context</p></div>
              </div>
              <pre><code>{error.example}</code></pre>
            </section>
          </div>

          <aside className="error-toc">
            <span className="mono-label">On this page</span>
            <nav aria-label="Error detail sections">
              <a href="#meaning">Meaning</a>
              <a href="#causes">Why it happens</a>
              <a href="#fix">How to fix it</a>
              <a href="#example">Code example</a>
            </nav>
          </aside>
        </div>
      </article>
    </div>
  );
}

export default ErrorDetailPage;
