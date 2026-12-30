import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

const AD_TYPES = ["meta_ads", "linkedin_ads", "google_ads", "retargeting", "email"];

function safeParse(str, fallback = {}) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export default function Drafts() {
  const [briefs, setBriefs] = useState([]);
  const [selectedBriefId, setSelectedBriefId] = useState(null);
  const [drafts, setDrafts] = useState([]);
  const [status, setStatus] = useState("");

  useEffect(() => {
    apiRequest("/briefs/")
      .then((data) => {
        const list = data.briefs || [];
        setBriefs(list);
        if (list.length > 0) setSelectedBriefId(list[0].id);
      })
      .catch(() => setBriefs([]));
  }, []);

  function loadOrGenerate(briefId, regenerate = false) {
    if (!briefId) return;
    setStatus("");
    apiRequest(`/drafts/generate/${briefId}?regenerate=${regenerate}`, { method: "POST" })
      .then((data) => {
        setDrafts(data.drafts || []);
        if (regenerate) setStatus("Template drafts regenerated.");
      })
      .catch((err) => setStatus(err.message));
  }

  useEffect(() => {
    loadOrGenerate(selectedBriefId, false);
  }, [selectedBriefId]);

  async function saveDraft(id, content) {
    try {
      const res = await apiRequest(`/drafts/${id}`, {
        method: "PUT",
        body: JSON.stringify({ content }),
      });
      if (res.draft) {
        setDrafts((prev) => prev.map((d) => (d.id === id ? res.draft : d)));
      }
      setStatus(
        res.draft?.validation_errors?.length
          ? "Saved with validation errors — fix before approval."
          : "Draft saved and passed validation."
      );
    } catch (err) {
      setStatus(err.message);
    }
  }

  function updateLocalContent(id, content) {
    setDrafts((prev) => prev.map((d) => (d.id === id ? { ...d, content } : d)));
  }

  if (briefs.length === 0) {
    return (
      <section className="page">
        <div className="card">
          <h2>Content Drafts</h2>
          <p className="muted">Create an event brief first to generate template content.</p>
          <Link to="/brief" className="btn">+ Create Event Brief</Link>
        </div>
      </section>
    );
  }

  const adDrafts = drafts.filter((d) => AD_TYPES.includes(d.asset_type));
  const landingAsset = drafts.find((d) => d.asset_type === "landing_page");
  const formAsset = drafts.find((d) => d.asset_type === "registration_form");
  const landing = landingAsset ? safeParse(landingAsset.content) : null;
  const regForm = formAsset ? safeParse(formAsset.content, { fields: [] }) : null;

  return (
    <section className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">Campaigns &rsaquo; Template Content Drafts</div>
          <h2>Generated Campaign Content</h2>
        </div>
        <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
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
          <button
            type="button"
            className="btn"
            onClick={() => loadOrGenerate(selectedBriefId, true)}
          >
            Regenerate
          </button>
        </div>
      </div>

      {status && <p className="status-text" style={{ margin: 0 }}>{status}</p>}

      {/* 1. Advertisement Content */}
      <div className="card">
        <h3>Advertisement Content</h3>
        <p className="muted">Auto-populated from your event brief using predefined channel templates.</p>
        <div className="rec-grid" style={{ marginTop: "1rem" }}>
          {adDrafts.map((d) => (
            <div key={d.id} className="card" style={{ padding: "1rem", display: "grid", gap: "0.65rem" }}>
              <div className="rec-top">
                <span className="font-medium">{d.title}</span>
                <span className="badge">{d.approval_status}</span>
              </div>
              <textarea
                rows={5}
                value={d.content}
                onChange={(e) => updateLocalContent(d.id, e.target.value)}
              />
              {d.validation_errors?.length > 0 && (
                <ul className="validation-box">
                  {d.validation_errors.map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                className="btn-ghost"
                onClick={() => saveDraft(d.id, d.content)}
              >
                Save Copy
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 2. Landing Page & 3. Registration Form */}
      <div className="form-grid" style={{ marginTop: 0 }}>
        {landing && (
          <div className="card" style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
            <span className="badge" style={{ width: "fit-content" }}>Landing Page</span>
            <h3 style={{ margin: 0 }}>{landing.heading}</h3>
            <p className="font-medium" style={{ margin: 0, color: "var(--primary)" }}>
              {landing.subheading}
            </p>
            <p className="muted">{landing.description}</p>
            <div>
              <div className="field-label">Key Benefits</div>
              <ul style={{ margin: "0.4rem 0 0", paddingLeft: "1.2rem" }}>
                {(landing.benefits || []).map((item, idx) => (
                  <li key={idx} style={{ marginBottom: "0.3rem", fontSize: "0.9rem" }}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <button type="button" className="btn">{landing.cta}</button>
            </div>
          </div>
        )}

        {regForm && (
          <div className="card" style={{ display: "grid", gap: "0.75rem", alignContent: "start" }}>
            <div className="rec-top">
              <span className="badge">Registration Form</span>
              <button
                type="button"
                className="btn-ghost"
                onClick={() => {
                  const hasConsent = (regForm.fields || []).some((f) => f.name === "email_consent");
                  const nextFields = hasConsent
                    ? regForm.fields.filter((f) => f.name !== "email_consent")
                    : [
                        ...regForm.fields,
                        {
                          name: "email_consent",
                          label: "I agree to receive email marketing updates about EDMO programs and events.",
                          type: "checkbox",
                          required: false,
                        },
                      ];
                  saveDraft(formAsset.id, JSON.stringify({ fields: nextFields }));
                }}
              >
                {(regForm.fields || []).some((f) => f.name === "email_consent")
                  ? "Remove Consent"
                  : "Add Consent"}
              </button>
            </div>
            <h3 style={{ margin: 0 }}>Event Registration Preview</h3>
            {formAsset?.validation_errors?.length > 0 && (
              <ul className="validation-box">
                {formAsset.validation_errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            )}
            <form onSubmit={(e) => e.preventDefault()}>
              {(regForm.fields || []).map((f) =>
                f.type === "checkbox" ? (
                  <label key={f.name} className="checkbox-label" style={{ whiteSpace: "normal" }}>
                    <input type="checkbox" />
                    <span>{f.label}</span>
                  </label>
                ) : (
                  <label key={f.name}>
                    {f.label} {f.required ? "*" : ""}
                    <input
                      type={f.type}
                      defaultValue={f.default || ""}
                      placeholder={`Enter ${f.label.toLowerCase()}`}
                    />
                  </label>
                )
              )}
              <button type="submit" className="btn btn-full">Submit Registration</button>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
