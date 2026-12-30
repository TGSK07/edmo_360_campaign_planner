import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function Recommendations() {
  const [briefs, setBriefs] = useState([]);
  const [selectedBriefId, setSelectedBriefId] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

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
    apiRequest(`/campaigns/recommendations/${selectedBriefId}`, { method: "POST" })
      .then((data) => setCampaigns(data.recommendations || []))
      .catch((err) => setStatus(err.message));
  }, [selectedBriefId]);

  const activeBrief = briefs.find((b) => b.id === selectedBriefId);
  const goal = activeBrief?.registration_goal || 0;

  function updateBudget(id, value) {
    const budget = Math.max(0, Number(value) || 0);
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, budget, estimated_registrations: c.cpr > 0 ? Math.round(budget / c.cpr) : 0 }
          : c
      )
    );
  }

  function toggleSelect(id) {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c))
    );
  }

  const selectedCampaigns = campaigns.filter((c) => c.selected);
  const totalBudget = selectedCampaigns.reduce((sum, c) => sum + c.budget, 0);
  const expectedRegs = selectedCampaigns.reduce((sum, c) => sum + c.estimated_registrations, 0);
  const goalPct = goal > 0 ? Math.min(100, Math.round((expectedRegs / goal) * 100)) : 0;

  async function handleApprovePlan() {
    if (!selectedBriefId) return;
    setSaving(true);
    setStatus("");
    try {
      const res = await apiRequest("/campaigns/approve", {
        method: "POST",
        body: JSON.stringify({
          brief_id: selectedBriefId,
          items: campaigns.map((c) => ({
            id: c.id,
            budget: c.budget,
            selected: c.selected,
          })),
        }),
      });
      setCampaigns(res.campaigns || campaigns);
      setStatus("Campaign plan approved and saved.");
    } catch (err) {
      setStatus(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (briefs.length === 0) {
    return (
      <section className="page">
        <div className="card">
          <h2>Campaign Recommendations</h2>
          <p className="muted">Create an event brief first to generate channel recommendations.</p>
          <Link to="/brief" className="btn">+ Create Event Brief</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Campaigns &rsaquo; Recommendations</div>
          <h2>{campaigns.length} Recommendations Ready for Review</h2>
        </div>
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
      </div>

      {/* Top summary & goal progress */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value">${totalBudget.toLocaleString()}</div>
          <div className="kpi-label">Total Selected Budget</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{expectedRegs.toLocaleString()}</div>
          <div className="kpi-label">Expected Registrations</div>
        </div>
        <div className="kpi-card kpi-wide">
          <div className="progress-header">
            <span className="font-medium">Registration Goal Progress</span>
            <span>
              <strong>{expectedRegs}</strong> / {goal} ({goalPct}%)
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${goalPct}%` }} />
          </div>
        </div>
      </div>

      {/* Recommendation cards */}
      <div className="rec-grid">
        {campaigns.map((c) => (
          <div key={c.id} className={`card rec-card ${c.selected ? "" : "rec-muted"}`}>
            <div className="rec-top">
              <div className="rec-channel">
                <span className="rec-icon">{c.icon}</span>
                <div>
                  <div className="font-medium">{c.channel}</div>
                  {c.status === "approved" && <span className="badge">Approved</span>}
                </div>
              </div>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={c.selected}
                  onChange={() => toggleSelect(c.id)}
                />
                Select
              </label>
            </div>

            <div className="rec-field">
              <span className="field-label">Target Audience</span>
              <p>{c.target_audience}</p>
            </div>

            <div className="rec-field">
              <span className="field-label">Why this channel?</span>
              <p className="muted">{c.reason}</p>
            </div>

            <div className="rec-metrics">
              <label>
                Budget ($)
                <input
                  type="number"
                  min="0"
                  value={c.budget}
                  onChange={(e) => updateBudget(c.id, e.target.value)}
                />
              </label>
              <div>
                <span className="field-label">Cost / Reg</span>
                <div className="metric-num">${c.cpr}</div>
              </div>
              <div>
                <span className="field-label">Est. Regs</span>
                <div className="metric-num">{c.estimated_registrations}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="approve-bar">
        {status && <span className="status-text">{status}</span>}
        <button
          type="button"
          className="btn"
          disabled={saving || selectedCampaigns.length === 0}
          onClick={handleApprovePlan}
        >
          {saving ? "Saving..." : "Approve Campaign Plan"}
        </button>
      </div>
    </section>
  );
}
