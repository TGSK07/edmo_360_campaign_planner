import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function Approvals() {
  const [approvals, setApprovals] = useState([]);

  useEffect(() => {
    apiRequest("/approvals/")
      .then((data) => setApprovals(data.approvals || []))
      .catch(() => setApprovals([]));
  }, []);

  return (
    <section>
      <h2>Approvals Queue</h2>
      {approvals.length === 0 ? (
        <p>No items pending approval.</p>
      ) : (
        <ul>
          {approvals.map((a) => (
            <li key={a.id}>{a.status}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
