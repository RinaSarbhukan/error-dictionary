import { Link } from "react-router-dom";

export default function AuthFrame({ children, footer }) {
  return (
    <div className="auth-screen">
      <aside className="auth-story">
        <Link className="auth-brand" to="/">
          <span className="auth-brand-mark" aria-hidden="true">&gt;_</span>
          <span>Error Dictionary</span>
        </Link>
        <div className="auth-story-content">
          <span className="mono-label">Developer utility</span>
          <h2>Less guessing.<br />More fixing.</h2>
          <p>Save the fixes you rely on and share what you learn with other developers.</p>
        </div>
        <footer><span>Error Dictionary</span><span>Developer reference</span></footer>
      </aside>

      <section className="auth-panel">
        <div className="auth-card">{children}</div>
        <footer><span>Error Dictionary</span><span>{footer}</span></footer>
      </section>
    </div>
  );
}
