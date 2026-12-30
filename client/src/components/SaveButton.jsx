import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";

export default function SaveButton({ id }) {
  const [message, setMessage] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { setAuth } = useAuth();

  async function handleSave() {
    setMessage("");

    try {
      await apiFetch(`/api/bookmarks/${id}`, { method: "POST" });
      setMessage("Saved");
    } catch (err) {
      if (err.status !== 401) {
        setMessage(err.message);
        return;
      }

      setAuth({ user: null, checking: false });
      navigate("/login", {
        state: {
          from: location,
          message: "Please log in to save errors.",
        },
      });
    }
  }

  return (
    <div className="save-button">
      <button type="button" onClick={handleSave}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-3-5 3z" /></svg>
        Save
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}
