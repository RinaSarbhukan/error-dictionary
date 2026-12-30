import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar({ theme, onToggleTheme }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const location = useLocation();
  const userInitial = user?.name?.trim().charAt(0).toUpperCase() || "U";
  const currentPage = location.pathname.startsWith("/saved")
    ? "Saved errors"
    : location.pathname.startsWith("/my-submissions")
      ? "My submissions"
      : location.pathname.startsWith("/admin")
        ? "Admin review"
        : location.pathname.startsWith("/add") || location.pathname.startsWith("/edit")
            ? location.pathname.startsWith("/edit") ? "Edit contribution" : "Contribute"
          : location.pathname.startsWith("/errors/")
            ? "Error details"
            : "Search";

  function handleLogout() {
    setOpen(false);
    setProfileOpen(false);
    logout();
  }

  return (
    <>
      {open && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <aside className={`sidebar${open ? " sidebar-open" : ""}`}>
        <Link className="sidebar-brand" to="/" onClick={() => setOpen(false)}>
          <span className="sidebar-brand-mark" aria-hidden="true">&gt;_</span>
          <span>Error Dictionary</span>
        </Link>

        <p className="sidebar-label">Workspace</p>
        <nav className="sidebar-nav" aria-label="Workspace">
          <NavLink to="/" end onClick={() => setOpen(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2" /></svg>
            <span>Search</span>
          </NavLink>
          {user && (
            <>
              <NavLink to="/saved" onClick={() => setOpen(false)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.5h12v16l-6-4-6 4z" /></svg>
                <span>Saved errors</span>
              </NavLink>
              <NavLink to="/my-submissions" onClick={() => setOpen(false)}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r=".8" /><circle cx="4.5" cy="12" r=".8" /><circle cx="4.5" cy="18" r=".8" /></svg>
                <span>My submissions</span>
              </NavLink>
              {user.role === "admin" && (
                <NavLink to="/admin" onClick={() => setOpen(false)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5h14v14H5z" /><path d="m8 12 2.5 2.5L16 9" /></svg>
                  <span>Admin review</span>
                </NavLink>
              )}
            </>
          )}
        </nav>

        <div className="sidebar-account">
          {user ? (
            <div className="account-menu-wrap">
              <button
                type="button"
                className="account-trigger"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((current) => !current)}
              >
                <span className="account-avatar">{userInitial}</span>
                <span className="account-copy"><strong>My account</strong><small>Signed in</small></span>
                <span className="account-chevron" aria-hidden="true">›</span>
              </button>
              {profileOpen && (
                <div className="account-menu" role="menu">
                  <button type="button" role="menuitem" className="account-logout" onClick={handleLogout}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M10 17l5-5-5-5M15 12H3" />
                      <path d="M12 3h6a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-6" />
                    </svg>
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link className="account-trigger" to="/login">
              <span className="account-avatar">?</span>
              <span className="account-copy"><strong>My account</strong><small>Sign in</small></span>
              <span className="account-chevron" aria-hidden="true">›</span>
            </Link>
          )}
        </div>
      </aside>

      <header className="workspace-topbar">
        <button
          type="button"
          className="sidebar-toggle"
          aria-label="Open navigation"
          aria-expanded={open}
          onClick={() => setOpen((current) => !current)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        </button>
        <div className="breadcrumbs"><span>Workspace</span><span aria-hidden="true">›</span><strong>{currentPage}</strong></div>
        <button
          type="button"
          className="workspace-theme-toggle"
          aria-pressed={theme === "dark"}
          onClick={onToggleTheme}
        >
          <span aria-hidden="true">{theme === "dark" ? "☾" : "☼"}</span>
          {theme === "dark" ? "Dark" : "Light"}
        </button>
      </header>
    </>
  );
}

export default Navbar;