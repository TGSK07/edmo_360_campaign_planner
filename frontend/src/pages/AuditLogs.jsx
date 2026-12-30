import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    apiRequest("/audit/")
      .then((data) => setLogs(data.logs || []))
      .catch(() => setLogs([]));
  }, []);

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Governance &rsaquo; Audit Logs</div>
          <h2>Audit Logs</h2>
        </div>
      </div>
      <div className="card">
        {logs.length === 0 ? (
          <p className="muted">No audit events recorded yet.</p>
        ) : (
          <ul>
            {logs.map((log) => (
              <li key={log.id}>{log.action}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
