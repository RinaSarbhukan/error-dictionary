import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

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
    <div className="auth-card">
      <h1>Create account</h1>
      <p className="auth-sub">Join and share the fixes you find.</p>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label>Name
          <input type="text" placeholder="Your name" required
            value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label>Email
          <input type="email" placeholder="you@example.com" required
            value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" placeholder="Choose a password" required
            value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        <button type="submit">Sign up</button>
        {message && <p className="error">{message}</p>}
      </form>
      <p className="auth-switch">Already have an account? <Link to="/login">Log in</Link></p>
    </div>
  );
}