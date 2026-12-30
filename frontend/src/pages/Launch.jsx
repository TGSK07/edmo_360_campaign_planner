import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function Launch() {
  const [briefs, setBriefs] = useState([]);
  const [selectedBriefId, setSelectedBriefId] = useState(null);
  const [readiness, setReadiness] = useState(null);
  const [liveCampaigns, setLiveCampaigns] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  function fetchLive() {
    apiRequest("/launch/live")
      .then((data) => setLiveCampaigns(data.live_campaigns || []))
      .catch(() => setLiveCampaigns([]));
  }

  function fetchStatus(briefId) {
    if (!briefId) return;
    apiRequest(`/launch/status/${briefId}`)
      .then((data) => setReadiness(data))
      .catch((err) => setError(err.message));
  }

  useEffect(() => {
    apiRequest("/briefs/")
      .then((data) => {
        const list = data.briefs || [];
        setBriefs(list);
        if (list.length > 0) setSelectedBriefId(list[0].id);
      })
      .catch(() => setBriefs([]));
    fetchLive();
  }, []);

  useEffect(() => {
    setStatus("");
    setError("");
    fetchStatus(selectedBriefId);
  }, [selectedBriefId]);

  async function confirmLaunch() {
    if (!selectedBriefId) return;
    setShowModal(false);
    setStatus("");
    setError("");
    try {
      const res = await apiRequest(`/launch/${selectedBriefId}`, { method: "POST" });
      setStatus(res.message);
      fetchStatus(selectedBriefId);
      fetchLive();
    } catch (err) {
      setError(err.message);
    }
  }

  const activeBrief = briefs.find((b) => b.id === selectedBriefId);

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Campaigns &rsaquo; Launch</div>
          <h2>Campaign Launch</h2>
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

      {status && <div className="success-box">{status}</div>}
      {error && <p className="error-text" style={{ margin: 0 }}>{error}</p>}

      {readiness && (
        <>
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-value">${(readiness.total_budget || 0).toLocaleString()}</div>
              <div className="kpi-label">Total Budget</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-value">{(readiness.estimated_registrations || 0).toLocaleString()}</div>
              <div className="kpi-label">Estimated Registrations</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-value">{readiness.selected_campaigns?.length || 0}</div>
              <div className="kpi-label">Selected Campaigns</div>
            </div>
            <div className="kpi-card">
              <div className="kpi-value">
                {readiness.approved_assets} / {readiness.total_assets}
              </div>
              <div className="kpi-label">Approved Assets</div>
            </div>
          </div>

          {readiness.unapproved_assets?.length > 0 && (
            <div className="validation-box">
              <strong>Launch blocked — approve these assets first:</strong>{" "}
              {readiness.unapproved_assets.join(", ")}{" "}
              <Link to="/approvals" style={{ marginLeft: "0.5rem" }}>Go to Approvals</Link>
            </div>
          )}

          <div className="form-grid" style={{ marginTop: 0 }}>
            <div className="card">
              <h3>Selected Campaigns</h3>
              {readiness.selected_campaigns?.length === 0 ? (
                <p className="muted">No campaigns selected. Approve a plan in Recommendations first.</p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Channel</th>
                      <th>Budget</th>
                      <th>Est. Regs</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readiness.selected_campaigns.map((c) => (
                      <tr key={c.id}>
                        <td className="font-medium">{c.icon} {c.channel}</td>
                        <td>${c.budget.toLocaleString()}</td>
                        <td>{c.estimated_registrations}</td>
                        <td>
                          <span className="badge">
                            {c.status === "launched" ? "Launched" : c.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <h3>Approved Assets</h3>
              {readiness.approved_asset_list?.length === 0 ? (
                <p className="muted">No approved assets yet.</p>
              ) : (
                <ul style={{ margin: "0.75rem 0 0", paddingLeft: "1.2rem", display: "grid", gap: "0.5rem" }}>
                  {readiness.approved_asset_list.map((a) => (
                    <li key={a.id}>
                      <span className="font-medium">{a.title}</span>{" "}
                      <span className="badge">Approved</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="approve-bar">
            <button
              type="button"
              className="btn"
              disabled={!readiness.can_launch || readiness.launched}
              onClick={() => setShowModal(true)}
            >
              {readiness.launched ? "Campaigns Launched" : "Launch Campaigns"}
            </button>
          </div>
        </>
      )}

      {/* Live Campaigns List */}
      <div className="card">
        <h3>Live Campaigns</h3>
        {liveCampaigns.length === 0 ? (
          <p className="muted">No campaigns have gone live yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Program</th>
                <th>Channel</th>
                <th>Budget</th>
                <th>Est. Regs</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {liveCampaigns.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium">{c.event_title}</td>
                  <td>{c.program}</td>
                  <td>{c.icon} {c.channel}</td>
                  <td>${c.budget.toLocaleString()}</td>
                  <td>{c.estimated_registrations}</td>
                  <td><span className="badge badge-success">{c.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Final Confirmation Modal */}
      {showModal && (
        <div className="modal-backdrop">
          <div className="card modal-card">
            <h3>Confirm Campaign Launch</h3>
            <p className="muted">
              Launch <strong>{readiness?.selected_campaigns?.length}</strong> selected campaigns for{" "}
              <strong>{activeBrief?.event_title}</strong> with a total budget of{" "}
              <strong>${(readiness?.total_budget || 0).toLocaleString()}</strong> and{" "}
              <strong>{readiness?.estimated_registrations}</strong> estimated registrations?
            </p>
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1rem" }}>
              <button type="button" className="btn-ghost" onClick={() => setShowModal(false)}>
                Cancel
              </button>
              <button type="button" className="btn" onClick={confirmLaunch}>
                Confirm &amp; Launch
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
