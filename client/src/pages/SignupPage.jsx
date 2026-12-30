import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthFrame from "../components/AuthFrame.jsx";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

export default function SignupPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/api/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Signup failed");
      await login(email, password);
      navigate("/", { replace: true });
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <AuthFrame footer="Create an account">
      <h1>Create account</h1>
      <form className="auth-form auth-icon-form" onSubmit={handleSubmit}>
        <label>Name
          <span className="auth-input-wrap">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5" /><path d="M5 20a7 7 0 0 1 14 0" /></svg>
            <input type="text" placeholder="Your name" required
              value={name} onChange={(e) => setName(e.target.value)} />
          </span>
        </label>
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
            <input type="password" placeholder="Choose a password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </span>
        </label>
        <button type="submit"><span>Sign up</span><span aria-hidden="true">→</span></button>
        {message && <p className="error" role="alert">{message}</p>}
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </AuthFrame>
  );
}