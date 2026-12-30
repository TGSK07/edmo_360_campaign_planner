import { Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import Approvals from "./pages/Approvals";
import AuditLogs from "./pages/AuditLogs";
import Brief from "./pages/Brief";
import Dashboard from "./pages/Dashboard";
import Drafts from "./pages/Drafts";
import Launch from "./pages/Launch";
import Login from "./pages/Login";
import Recommendations from "./pages/Recommendations";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/brief" element={<Brief />} />
          <Route path="/recommendations" element={<Recommendations />} />
          <Route path="/drafts" element={<Drafts />} />
          <Route path="/approvals" element={<Approvals />} />
          <Route path="/launch" element={<Launch />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
        </Routes>
      </main>
    </>
  );
}
