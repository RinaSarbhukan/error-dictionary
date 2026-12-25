
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <span className="brand">Error Dictionary</span>

      <nav>
        <NavLink to="/" end>
          Search
        </NavLink>

        {user ? (
          <>
            {user.role === "admin" && (
              <NavLink to="/admin">
                Admin Review
              </NavLink>
            )}

            <NavLink to="/saved">
              Saved
            </NavLink>

            <NavLink to="/my-submissions">
              My Submissions
            </NavLink>

            <span>Welcome, {user.name}</span>

            <button onClick={logout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">
              Login
            </NavLink>

            <NavLink to="/signup">
              Signup
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
