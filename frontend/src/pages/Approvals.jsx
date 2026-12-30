import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function Approvals() {
  const [approvals, setApprovals] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/approvals/")
      .then((data) => setApprovals(data.approvals || []))
      .catch(() => setApprovals([]));
  }, []);

  async function decide(id, decision) {
    setStatus("");
    setError("");
    try {
      const res = await apiRequest(`/approvals/${id}/decision`, {
        method: "POST",
        body: JSON.stringify({ decision }),
      });
      if (res.asset) {
        setApprovals((prev) => prev.map((a) => (a.id === id ? res.asset : a)));
      }
      setStatus(res.message || `Asset ${decision}.`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Governance &rsaquo; Approvals</div>
          <h2>Approvals Queue</h2>
        </div>
      </div>

      {status && <p className="status-text" style={{ margin: 0 }}>{status}</p>}
      {error && <p className="error-text" style={{ margin: 0 }}>{error}</p>}

      <div className="card">
        {approvals.length === 0 ? (
          <p className="muted">No assets ready for approval yet. Generate drafts first.</p>
        ) : (
          <div style={{ display: "grid", gap: "1rem" }}>
            {approvals.map((a) => {
              const hasErrors = (a.validation_errors || []).length > 0;
              return (
                <div key={a.id} className="card" style={{ padding: "1rem", display: "grid", gap: "0.6rem" }}>
                  <div className="rec-top">
                    <span className="font-medium">{a.title}</span>
                    <span className="badge">{a.approval_status}</span>
                  </div>
                  <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{a.content}</p>
                  {hasErrors && (
                    <ul className="validation-box">
                      {a.validation_errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  )}
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button
                      type="button"
                      className="btn"
                      disabled={hasErrors}
                      onClick={() => decide(a.id, "approved")}
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => decide(a.id, "rejected")}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
