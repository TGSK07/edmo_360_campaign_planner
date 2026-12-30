import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Approvals from "./pages/Approvals";
import AuditLogs from "./pages/AuditLogs";
import Brief from "./pages/Brief";
import Dashboard from "./pages/Dashboard";
import Drafts from "./pages/Drafts";
import Launch from "./pages/Launch";
import Login from "./pages/Login";
import Recommendations from "./pages/Recommendations";

export default function App() {
  const { pathname } = useLocation();
  const isLoginPage = pathname === "/login";

  return (
    <div className={isLoginPage ? "auth-shell" : "app-shell"}>
      {!isLoginPage && <Navbar />}
      <main className={isLoginPage ? "auth-main" : "main-content"}>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/brief" element={<ProtectedRoute><Brief /></ProtectedRoute>} />
          <Route path="/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
          <Route path="/drafts" element={<ProtectedRoute><Drafts /></ProtectedRoute>} />
          <Route path="/approvals" element={<ProtectedRoute><Approvals /></ProtectedRoute>} />
          <Route path="/launch" element={<ProtectedRoute><Launch /></ProtectedRoute>} />
          <Route path="/audit-logs" element={<ProtectedRoute><AuditLogs /></ProtectedRoute>} />
        </Routes>
      </main>
    </div>
  );
}
