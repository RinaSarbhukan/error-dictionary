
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
  const isLoginPage = location.pathname === "/login";
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("error-dictionary-theme") === "dark" ? "dark" : "light"
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("error-dictionary-theme", theme);
  }, [theme]);

  return (
    <div className={`app-shell${isLoginPage ? " login-layout" : ""}`}>
      {!isLoginPage && (
        <Navbar
          theme={theme}
          onToggleTheme={() => setTheme((current) => current === "dark" ? "light" : "dark")}
        />
      )}

      <main className="container">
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
      </main>
    </div>
  );
}

export default App;
