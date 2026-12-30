import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { isAuthenticated, isMarketingUser, loading, logout } = useAuth();

  if (loading) {
    return <p>Checking session...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (!isMarketingUser) {
    return (
      <section className="access-denied">
        <h2>Access Denied</h2>
        <p>
          Your account role (<strong>Admissions Advisor</strong>) does not have
          permission to access the EDMO 360 Campaign Planner.
        </p>
        <button type="button" className="btn" onClick={logout}>
          Sign Out
        </button>
      </section>
    );
  }

  return children;
}
