import { useState } from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  function closeMenu(e) {
    if (e.target.closest("a, button")) setOpen(false);
  }

  return (
    <header className="navbar">
      <span className="brand">Error Dictionary</span>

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
        <NavLink to="/" end>Search</NavLink>

        {user ? (
          <>
            {user.role === "admin" && (
              <NavLink to="/admin">Admin Review</NavLink>
            )}
            <NavLink to="/saved">Saved</NavLink>
            <NavLink to="/my-submissions">My Submissions</NavLink>
            <span>Welcome, {user.name}</span>
            <button onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/signup">Signup</NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;