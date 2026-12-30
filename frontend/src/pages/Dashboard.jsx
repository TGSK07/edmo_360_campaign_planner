import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

export default function Dashboard() {
  const [briefs, setBriefs] = useState([]);

  useEffect(() => {
    apiRequest("/briefs/")
      .then((data) => setBriefs(data.briefs || []))
      .catch(() => setBriefs([]));
  }, []);

  const totalGoal = briefs.reduce((sum, b) => sum + (b.registration_goal || 0), 0);
  const totalBudget = briefs.reduce((sum, b) => sum + (b.paid_budget || 0), 0);
  const uniquePrograms = new Set(briefs.map((b) => b.program)).size;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Marketing &rsaquo; Dashboard</div>
          <h2>Marketing Overview</h2>
        </div>
        <Link to="/brief" className="btn">
          + New Event Brief
        </Link>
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
            <p className="muted">Higher-ed recruitment events planned in EDMO 360.</p>
          </div>
        </div>

        {briefs.length === 0 ? (
          <p className="muted">No event briefs yet. Create one to start planning.</p>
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
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
