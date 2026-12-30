import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function Approvals() {
  const [briefs, setBriefs] = useState([]);
  const [selectedBriefId, setSelectedBriefId] = useState(null);
  const [assets, setAssets] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/briefs/")
      .then((data) => {
        const list = data.briefs || [];
        setBriefs(list);
        if (list.length > 0) setSelectedBriefId(list[0].id);
      })
      .catch(() => setBriefs([]));
  }, []);

  useEffect(() => {
    if (!selectedBriefId) return;
    setStatus("");
    setError("");
    apiRequest(`/approvals/?brief_id=${selectedBriefId}`)
      .then((data) => setAssets(data.approvals || []))
      .catch(() => setAssets([]));
  }, [selectedBriefId]);

  function replaceAsset(updated) {
    setAssets((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
  }

  async function decide(id, decision) {
    setStatus("");
    setError("");
    try {
      const res = await apiRequest(`/approvals/${id}/decision`, {
        method: "POST",
        body: JSON.stringify({ decision }),
      });
      if (res.asset) replaceAsset(res.asset);
      setStatus(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  async function saveEdit(id) {
    setStatus("");
    setError("");
    try {
      const res = await apiRequest(`/drafts/${id}`, {
        method: "PUT",
        body: JSON.stringify({ content: editText }),
      });
      if (res.draft) replaceAsset(res.draft);
      setEditingId(null);
      setStatus(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  async function regenerateAsset(id) {
    setStatus("");
    setError("");
    try {
      const res = await apiRequest(`/drafts/${id}/regenerate`, { method: "POST" });
      if (res.draft) replaceAsset(res.draft);
      setStatus(res.message);
    } catch (err) {
      setError(err.message);
    }
  }

  const approvedCount = assets.filter((a) => a.approval_status === "approved").length;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Governance &rsaquo; Approvals</div>
          <h2>Asset Approvals ({approvedCount}/{assets.length} Approved)</h2>
        </div>
        {briefs.length > 0 && (
          <select
            className="brief-select"
            value={selectedBriefId || ""}
            onChange={(e) => setSelectedBriefId(Number(e.target.value))}
          >
            {briefs.map((b) => (
              <option key={b.id} value={b.id}>
                {b.event_title} ({b.program})
              </option>
            ))}
          </select>
        )}
      </div>

      {status && <p className="status-text" style={{ margin: 0 }}>{status}</p>}
      {error && <p className="error-text" style={{ margin: 0 }}>{error}</p>}

      {assets.length === 0 ? (
        <div className="card">
          <p className="muted">No drafts found for this brief yet.</p>
          <Link to="/drafts" className="btn" style={{ marginTop: "0.75rem" }}>
            Go to Drafts
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gap: "1rem" }}>
          {assets.map((a) => {
            const isApproved = a.approval_status === "approved";
            const hasErrors = (a.validation_errors || []).length > 0;
            const isEditing = editingId === a.id;

            return (
              <div key={a.id} className="card" style={{ display: "grid", gap: "0.7rem" }}>
                <div className="rec-top">
                  <span className="font-medium">{a.title}</span>
                  <span className="badge">{a.approval_status}</span>
                </div>

                {isEditing ? (
                  <textarea
                    rows={5}
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                  />
                ) : (
                  <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{a.content}</p>
                )}

                {hasErrors && (
                  <ul className="validation-box">
                    {a.validation_errors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                )}

                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {isEditing ? (
                    <>
                      <button type="button" className="btn" onClick={() => saveEdit(a.id)}>
                        Save &amp; Revalidate
                      </button>
                      <button type="button" className="btn-ghost" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        className="btn"
                        disabled={hasErrors || isApproved}
                        onClick={() => decide(a.id, "approved")}
                      >
                        {isApproved ? "Approved" : "Approve"}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost"
                        onClick={() => {
                          setEditingId(a.id);
                          setEditText(a.content);
                        }}
                      >
                        {isApproved ? "Edit (Resets Approval)" : "Edit"}
                      </button>
                      {!isApproved && (
                        <>
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => regenerateAsset(a.id)}
                          >
                            Regenerate
                          </button>
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => decide(a.id, "rejected")}
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
