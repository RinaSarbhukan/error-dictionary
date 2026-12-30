
import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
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
import { useAuth } from "./context/AuthContext";
import "./App.css";

function App() {
  const { user, checking } = useAuth();
  const location = useLocation();
  const isAuthPage = location.pathname === "/login" || location.pathname === "/signup";
  const showWorkspaceChrome = !isAuthPage && !checking && Boolean(user);
  const from = location.state?.from;
  const postLoginTarget = from?.pathname && from.pathname !== "/login" && from.pathname !== "/signup"
    ? `${from.pathname}${from.search || ""}${from.hash || ""}`
    : "/";
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("error-dictionary-theme") === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("error-dictionary-theme", theme);
  }, [theme]);

  return (
    <div className={`app-shell ${showWorkspaceChrome ? "workspace-layout" : "auth-layout"}`}>
      {showWorkspaceChrome && (
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")}
        />
      )}

      <main className={showWorkspaceChrome ? "container workspace-main" : "auth-container"}>
        <Routes>
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <SearchPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/errors/:id"
            element={
              <ProtectedRoute>
                <ErrorDetailPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/login"
            element={user ? <Navigate to={postLoginTarget} replace /> : <LoginPage />}
          />

          <Route
            path="/signup"
            element={user ? <Navigate to={postLoginTarget} replace /> : <SignupPage />}
          />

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

          <Route
            path="*"
            element={
              <ProtectedRoute>
                <NotFoundPage />
              </ProtectedRoute>
            }
          />
        </Routes>
        {showWorkspaceChrome && (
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
