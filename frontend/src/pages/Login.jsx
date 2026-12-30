import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ROLES, useAuth } from "../context/AuthContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(email, password);
      if (user.role === ROLES.MARKETING_USER) {
        navigate("/dashboard", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(err.message || "Login failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card auth-card">
      <div className="brand" style={{ marginBottom: "1rem" }}>
        <div className="brand-mark">E</div>
        <div>
          <div className="brand-title">EDMO 360</div>
          <div className="brand-sub">Campaign Planner</div>
        </div>
      </div>
      <h2 className="card-title" style={{ marginBottom: "0.25rem" }}>Sign In</h2>
      <p className="muted" style={{ marginBottom: "1.25rem" }}>
        Sign in to manage higher-ed event campaigns.
      </p>
      <form onSubmit={handleSubmit}>
        <label>
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="marketing@edmo.edu"
            required
          />
        </label>
        <label>
          Password
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
        </label>
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Signing in..." : "Login"}
        </button>
      </form>
      {error && <p className="error-text">{error}</p>}
      <div className="demo-box">
        <strong>Demo Accounts (click to fill):</strong>
        <button
          type="button"
          className="btn-ghost"
          style={{ width: "100%", textAlign: "left", marginTop: "0.5rem" }}
          onClick={() => {
            setEmail("marketing@edmo.edu");
            setPassword("password123");
          }}
        >
          Marketing User (full access): <code>marketing@edmo.edu</code>
        </button>
        <button
          type="button"
          className="btn-ghost"
          style={{ width: "100%", textAlign: "left", marginTop: "0.5rem" }}
          onClick={() => {
            setEmail("advisor@edmo.edu");
            setPassword("password123");
          }}
        >
          Admissions Advisor (blocked): <code>advisor@edmo.edu</code>
        </button>
      </div>
    </section>
  );
}
