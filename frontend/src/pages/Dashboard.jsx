import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";
import CampaignChatDrawer from "../components/CampaignChatDrawer";

export default function Dashboard() {
  const [briefs, setBriefs] = useState([]);
  const [liveCampaigns, setLiveCampaigns] = useState([]);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeBrief, setActiveBrief] = useState(null);

  function loadData() {
    apiRequest("/briefs/")
      .then((data) => setBriefs(data.briefs || []))
      .catch(() => setBriefs([]));
    apiRequest("/launch/live")
      .then((data) => setLiveCampaigns(data.live_campaigns || []))
      .catch(() => setLiveCampaigns([]));
  }

  useEffect(() => {
    loadData();
  }, []);

  const totalGoal = briefs.reduce((sum, b) => sum + (b.registration_goal || 0), 0);
  const totalBudget = briefs.reduce((sum, b) => sum + (b.paid_budget || 0), 0);
  const uniquePrograms = new Set(briefs.map((b) => b.program)).size;

  function openNewEventChat() {
    setActiveBrief(null);
    setChatOpen(true);
  }

  function openExistingBriefChat(brief) {
    setActiveBrief(brief);
    setChatOpen(true);
  }

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Marketing &rsaquo; Command Center</div>
          <h2>Marketing Overview</h2>
        </div>
        <button type="button" className="btn" onClick={openNewEventChat}>
          + New Event
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-value">{briefs.length}</div>
          <div className="kpi-label">Event Briefs</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{totalGoal.toLocaleString()}</div>
          <div className="kpi-label">Registration Goal</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">${totalBudget.toLocaleString()}</div>
          <div className="kpi-label">Total Paid Budget</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-value">{uniquePrograms}</div>
          <div className="kpi-label">Active Programs</div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h3>Recent Event Briefs</h3>
            <p className="muted">Click any event to continue planning in EDMO AI chat.</p>
          </div>
        </div>

        {briefs.length === 0 ? (
          <p className="muted">No event briefs yet. Click "+ New Event" to start planning with EDMO AI.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Type</th>
                <th>Program</th>
                <th>Date &amp; Time</th>
                <th>Goal</th>
                <th>Paid Budget</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {briefs.map((b) => (
                <tr key={b.id}>
                  <td className="font-medium">{b.event_title}</td>
                  <td><span className="badge">{b.event_type}</span></td>
                  <td>{b.program}</td>
                  <td>{b.event_datetime?.replace("T", " ")}</td>
                  <td>{b.registration_goal}</td>
                  <td>${Number(b.paid_budget).toLocaleString()}</td>
                  <td>
                    <button
                      type="button"
                      className="btn-ghost"
                      onClick={() => openExistingBriefChat(b)}
                    >
                      Open in Chat
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {liveCampaigns.length > 0 && (
        <div className="card">
          <h3>Live Campaigns</h3>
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
        </div>
      )}

      <CampaignChatDrawer
        open={chatOpen}
        initialBrief={activeBrief}
        onClose={() => setChatOpen(false)}
        onUpdated={loadData}
      />
    </section>
  );
}
