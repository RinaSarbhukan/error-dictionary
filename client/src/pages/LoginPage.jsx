import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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
    <div className="auth-card">
      <h1>Welcome back</h1>
      <p className="auth-sub">Log in to save and submit error fixes.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>Email
          <input type="email" placeholder="you@example.com" required
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" placeholder="Your password" required
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit">Log in</button>
        {message && <p className="error">{message}</p>}
      </form>
      <p className="auth-switch">New here? <Link to="/signup">Create an account</Link></p>
    </div>
  );
}