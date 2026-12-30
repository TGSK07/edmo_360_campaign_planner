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
          <div className="breadcrumb">Governance &rsaquo; Activity Logs</div>
          <h2>Activity Logs</h2>
        </div>
      </div>

      <div className="card">
        <h3>Recent Activity History</h3>
        {logs.length === 0 ? (
          <p className="muted">No activity recorded yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Action</th>
                <th>Details</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="font-medium">{log.user}</td>
                  <td><span className="badge">{log.action}</span></td>
                  <td className="muted">{log.details}</td>
                  <td>{log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
