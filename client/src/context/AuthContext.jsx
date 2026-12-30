
import { createContext, useContext, useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:5000" : "");

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    user: null,
    checking: true,
  });

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuth({ user: null, checking: false });
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  // Check logged-in user when the app loads
  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_URL}/api/auth/me`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((user) => {
        if (!controller.signal.aborted) {
          setAuth({ user, checking: false });
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setAuth({ user: null, checking: false });
        }
      });

    return () => controller.abort();
  }, []);

  // Login function
  async function login(email, password) {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Login failed");
    }

    setAuth({
      user: data.user,
      checking: false,
    });
  }

  // Logout function
  async function logout() {
    const res = await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    if (!res.ok) {
      throw new Error("Logout failed");
    }

    setAuth({
      user: null,
      checking: false,
    });
  }

  return (
    <AuthContext.Provider value={{ ...auth, setAuth, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
