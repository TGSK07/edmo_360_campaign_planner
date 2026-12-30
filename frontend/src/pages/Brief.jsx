import { useState } from "react";
import { apiRequest } from "../api/client";

export default function Brief() {
  const [form, setForm] = useState({
    title: "",
    objective: "",
    target_audience: "",
    budget: 0,
  });
  const [status, setStatus] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      const result = await apiRequest("/briefs/", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setStatus(result.message || "Brief saved.");
    } catch (error) {
      setStatus(error.message);
    }
  }

  return (
    <section>
      <h2>Create Campaign Brief</h2>
      <form onSubmit={handleSubmit}>
        <label>
          Title
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </label>
        <label>
          Objective
          <textarea
            value={form.objective}
            onChange={(e) => setForm({ ...form, objective: e.target.value })}
            required
          />
        </label>
        <label>
          Target Audience
          <input
            type="text"
            value={form.target_audience}
            onChange={(e) =>
              setForm({ ...form, target_audience: e.target.value })
            }
            required
          />
        </label>
        <label>
          Budget
          <input
            type="number"
            min="0"
            value={form.budget}
            onChange={(e) =>
              setForm({ ...form, budget: Number(e.target.value) })
            }
          />
        </label>
        <button type="submit" className="btn">
          Save Brief
        </button>
      </form>
      {status && <p>{status}</p>}
    </section>
  );
}
