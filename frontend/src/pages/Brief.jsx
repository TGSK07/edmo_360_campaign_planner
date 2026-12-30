import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const INITIAL_FORM = {
  event_type: "Webinar",
  program: "",
  event_title: "",
  event_datetime: "",
  target_audience: "",
  registration_goal: 100,
  paid_budget: 1000,
};

const EVENT_TYPES = [
  "Webinar",
  "Open House",
  "Info Session",
  "Campus Tour",
  "Application Workshop",
];

export default function Brief() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [briefs, setBriefs] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    apiRequest("/briefs/")
      .then((data) => setBriefs(data.briefs || []))
      .catch(() => setBriefs([]));
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setStatus("");
    try {
      const result = await apiRequest("/briefs/", {
        method: "POST",
        body: JSON.stringify(form),
      });
      if (result.brief) {
        setBriefs((prev) => [result.brief, ...prev]);
      }
      setForm(INITIAL_FORM);
      setStatus("Event brief saved.");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <section className="page">
      <div className="breadcrumb">Event &rsaquo; Create Event Brief</div>

      <div className="card">
        <h2 className="card-title">Create New Event Brief</h2>
        <form onSubmit={handleSubmit} className="form-grid">
          <label>
            Event Type *
            <select
              value={form.event_type}
              onChange={(e) => setForm({ ...form, event_type: e.target.value })}
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </label>

          <label>
            Program *
            <input
              type="text"
              placeholder="e.g., Online MBA, MS Computer Science"
              value={form.program}
              onChange={(e) => setForm({ ...form, program: e.target.value })}
              required
            />
          </label>

          <label>
            Event Title *
            <input
              type="text"
              placeholder="e.g., Fall MBA Admissions Info Session"
              value={form.event_title}
              onChange={(e) => setForm({ ...form, event_title: e.target.value })}
              required
            />
          </label>

          <label>
            Date &amp; Time *
            <input
              type="datetime-local"
              value={form.event_datetime}
              onChange={(e) => setForm({ ...form, event_datetime: e.target.value })}
              required
            />
          </label>

          <label>
            Target Audience *
            <input
              type="text"
              placeholder="e.g., Working professionals (3-7 yrs exp)"
              value={form.target_audience}
              onChange={(e) => setForm({ ...form, target_audience: e.target.value })}
              required
            />
          </label>

          <label>
            Registration Goal *
            <input
              type="number"
              min="0"
              value={form.registration_goal}
              onChange={(e) =>
                setForm({ ...form, registration_goal: Number(e.target.value) })
              }
              required
            />
          </label>

          <label>
            Paid Budget ($) *
            <input
              type="number"
              min="0"
              value={form.paid_budget}
              onChange={(e) =>
                setForm({ ...form, paid_budget: Number(e.target.value) })
              }
              required
            />
          </label>

          <div className="form-full">
            <button type="submit" className="btn btn-full">
              Create Event Brief
            </button>
          </div>
        </form>
        {status && <p className="status-text">{status}</p>}
      </div>

      <div className="card">
        <h3>Previously Created Briefs</h3>
        {briefs.length === 0 ? (
          <p className="muted">No briefs saved yet.</p>
        ) : (
          <table className="data-table">
            <thead>
              <tr>
                <th>Event Title</th>
                <th>Type</th>
                <th>Program</th>
                <th>Date &amp; Time</th>
                <th>Audience</th>
                <th>Goal</th>
                <th>Budget</th>
              </tr>
            </thead>
            <tbody>
              {briefs.map((b) => (
                <tr key={b.id}>
                  <td className="font-medium">{b.event_title}</td>
                  <td><span className="badge">{b.event_type}</span></td>
                  <td>{b.program}</td>
                  <td>{b.event_datetime?.replace("T", " ")}</td>
                  <td>{b.target_audience}</td>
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
