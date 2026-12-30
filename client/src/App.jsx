
import { useEffect, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import ErrorDetailPage from "./pages/ErrorDetailPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import MySubmissions from "./pages/MySubmissions.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import EntryPage from "./pages/EntryPage.jsx";
import SavedPage from "./pages/SavedPage.jsx";
import "./App.css";

function App() {
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("error-dictionary-theme") === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("error-dictionary-theme", theme);
  }, [theme]);

  return (
    <div className={`app-shell ${isAuthPage ? "auth-layout" : "workspace-layout"}`}>
      {!isAuthPage && (
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")}
        />
      )}

      <main className={isAuthPage ? "auth-container" : "container workspace-main"}>
        <Routes>
          <Route path="/" element={<SearchPage />} />

          <Route
            path="/errors/:id"
            element={<ErrorDetailPage />}
          />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/signup" element={<SignupPage />} />

          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />

          <Route
            path="/my-submissions"
            element={
              <ProtectedRoute>
                <MySubmissions />
              </ProtectedRoute>
            }
          />

          <Route
            path="/saved"
            element={
              <ProtectedRoute>
                <SavedPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/add"
            element={
              <ProtectedRoute>
                <EntryPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/edit/:id"
            element={
              <ProtectedRoute>
                <EntryPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        {!isAuthPage && (
          <footer className="workspace-footer">
            <span>Error Dictionary</span>
            <span>
              {location.pathname === "/saved"
                ? "Personal library"
                : location.pathname === "/my-submissions"
                  ? "Contributions"
                  : location.pathname === "/admin"
                    ? "Admin review"
                    : "Developer reference"}
            </span>
          </footer>
        )}
      </main>
    </div>
  );
}

export default App;
