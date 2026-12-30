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
    <section>
      <h2>Audit Logs</h2>
      {logs.length === 0 ? (
        <p>No audit events recorded yet.</p>
      ) : (
        <ul>
          {logs.map((log) => (
            <li key={log.id}>{log.action}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
