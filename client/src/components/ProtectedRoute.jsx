import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, checking } = useAuth();
  const location = useLocation();

  if (checking) return <p>Loading...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}