import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isMarketingUser, loading } = useAuth();

  if (loading) {
    return <p>Checking session...</p>;
  }

  if (!isAuthenticated || !isMarketingUser) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
