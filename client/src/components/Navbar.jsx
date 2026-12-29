import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  function closeMenu(e) {
    if (e.target.closest("a, button")) setOpen(false);
  }

  return (
    <header className="navbar">
      <NavLink className="brand" to="/" onClick={() => setOpen(false)}>
        <span className="brand-mark" aria-hidden="true">ED</span>
        <span>Error Dictionary</span>
      </NavLink>

      <button
        type="button"
        className="menu-button"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? "✕" : "☰"}
      </button>

      <nav className={open ? "open" : ""} onClick={closeMenu}>
        <div className="nav-pages">
          <NavLink to="/" end>Search</NavLink>
          {user ? (
            <>
              {user.role === "admin" && (
                <NavLink to="/admin">Admin Review</NavLink>
              )}
              <NavLink to="/saved">Saved</NavLink>
              <NavLink to="/my-submissions">My Submissions</NavLink>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup">Signup</NavLink>
            </>
          )}
        </div>

        <div className="nav-controls">
          <button
            type="button"
            className="theme-toggle"
            aria-pressed={theme === "dark"}
            aria-label={`${theme === "dark" ? "Dark" : "Light"} theme enabled`}
            onClick={onToggleTheme}
          >
            <span aria-hidden="true">{theme === "dark" ? "☾" : "☼"}</span>
            <span>{theme === "dark" ? "Dark" : "Light"}</span>
          </button>
          {user && <button onClick={logout}>Logout</button>}
        </div>
      </nav>
    </header>
  );
}

export default Navbar;