
import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="not-found-page">
      <h1>Page not found</h1>
      <p>This page does not exist.</p>
      <Link to="/">Back to search</Link>
    </div>
  );
}

export default NotFoundPage;
