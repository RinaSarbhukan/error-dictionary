
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import SaveButton from "../components/SaveButton.jsx";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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
    <article className="error-card">
      <header className="error-header">
        <span className={`tag category-${error.category.toLowerCase()}`}>
          {error.category}
        </span>
        <h1>{error.message}</h1>
      </header>

      <div className="error-body">
        <SaveButton id={error._id} />

        <section className="meaning-section">
          <h2>Meaning</h2>
          <p>{error.meaning}</p>
        </section>

        <h2>Why it happens</h2>
        <ol>
          {error.causes?.map((cause, index) => (
            <li key={index}>{cause}</li>
          ))}
        </ol>

        <section className="fix">
          <h2>How to fix it</h2>
          <p>{error.fix}</p>
        </section>

        <h2>Code example</h2>
        <pre>
          <code>{error.example}</code>
        </pre>

        <Link className="back-to-search" to="/">← Back to search</Link>
      </div>
    </article>
  );
}

export default ErrorDetailPage;
