
import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import SearchPage from "./pages/SearchPage.jsx";
import ErrorDetailPage from "./pages/ErrorDetailPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import "./App.css";

function App() {
  return (
    <>
      <Navbar />

      <main className="container">
        <Routes>
          <Route path="/" element={<SearchPage />} />
          <Route
            path="/errors/:id"
            element={<ErrorDetailPage />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
