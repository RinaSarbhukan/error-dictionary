import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthFrame from "../components/AuthFrame.jsx";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(location.state?.message || "");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      await login(email, password);
      const from = location.state?.from;
      navigate(
        from ? `${from.pathname}${from.search || ""}${from.hash || ""}` : "/",
        { replace: true }
      );
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AuthFrame footer="Account access">
      <h1>Welcome back</h1>
      <form className="auth-form auth-icon-form" onSubmit={handleSubmit}>
        <label>Email
          <span className="auth-input-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="m4.5 7 7.5 6 7.5-6" /></svg>
            <input type="email" placeholder="you@example.com" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </span>
        </label>
        <label>Password
          <span className="auth-input-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10" width="15" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg>
            <input type="password" placeholder="Your password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </span>
        </label>
        <button type="submit"><span>Log in</span><span aria-hidden="true">→</span></button>
        {message && <p className="error" role="alert">{message}</p>}
      </form>
      <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
    </AuthFrame>
  );
}