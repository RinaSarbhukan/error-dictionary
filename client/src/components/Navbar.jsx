
import { NavLink } from "react-router-dom";

function Navbar() {
  return (
    <header className="navbar">
      <span className="brand">Error Dictionary</span>

      <nav>
        <NavLink to="/" end>
          Search
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
