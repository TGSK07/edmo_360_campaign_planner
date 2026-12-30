import { useEffect, useRef, useState } from "react";
import { apiRequest } from "../api/client";

const INITIAL_BRIEF = {
  event_type: "Webinar",
  program: "",
  event_title: "",
  event_datetime: "",
  target_audience: "",
  registration_goal: 100,
  paid_budget: 1000,
};

const EVENT_TYPES = ["Webinar", "Open House", "Info Session", "Campus Tour", "Application Workshop"];
const AD_TYPES = ["meta_ads", "linkedin_ads", "google_ads", "retargeting", "email"];

function safeParse(str, fallback = {}) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export default function CampaignChatDrawer({ open, initialBrief, onClose, onUpdated }) {
  const [step, setStep] = useState("brief"); // brief -> recommendations -> drafts -> launch -> done
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [briefForm, setBriefForm] = useState(INITIAL_BRIEF);
  const [brief, setBrief] = useState(null);
  const [campaigns, setCampaigns] = useState([]);
  const [assets, setAssets] = useState([]);
  const [readiness, setReadiness] = useState(null);
  const [confirmLaunch, setConfirmLaunch] = useState(false);
  const [busy, setBusy] = useState(false);
  const bottomRef = useRef(null);

  function pushMsg(sender, text) {
    setMessages((prev) => [...prev, { id: Date.now() + Math.random(), sender, text }]);
  }

  useEffect(() => {
    if (!open) return;
    setConfirmLaunch(false);
    setChatInput("");
    if (initialBrief) {
      setBrief(initialBrief);
      setStep("recommendations");
      setMessages([
        {
          id: 1,
          sender: "ai",
          text: `Welcome back! Loaded "${initialBrief.event_title}" (${initialBrief.program}). Let's review your channel recommendations.`,
        },
      ]);
      loadRecommendations(initialBrief);
    } else {
      setBrief(null);
      setBriefForm(INITIAL_BRIEF);
      setCampaigns([]);
      setAssets([]);
      setReadiness(null);
      setStep("brief");
      setMessages([
        {
          id: 1,
          sender: "ai",
          text: "Hi! I'm EDMO AI. Fill in your event brief below and I'll generate channel recommendations, ad drafts, validation checks, and launch your 360° campaign step-by-step.",
        },
      ]);
    }
  }, [open, initialBrief]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, step, confirmLaunch]);

  async function loadRecommendations(targetBrief) {
    setBusy(true);
    try {
      const data = await apiRequest(`/campaigns/recommendations/${targetBrief.id}`, { method: "POST" });
      setCampaigns(data.recommendations || []);
    } catch (err) {
      pushMsg("ai", `Error loading recommendations: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleBriefSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await apiRequest("/briefs/", {
        method: "POST",
        body: JSON.stringify(briefForm),
      });
      const created = res.brief;
      setBrief(created);
      onUpdated?.();
      pushMsg("user", `Create ${created.event_type}: "${created.event_title}" for ${created.program} (Goal: ${created.registration_goal}, Budget: $${created.paid_budget})`);
      pushMsg("ai", `Event brief saved! I generated 6 recommended channels tailored to ${created.target_audience}. Adjust budgets or checkboxes below, then approve the plan.`);
      setStep("recommendations");
      await loadRecommendations(created);
    } catch (err) {
      pushMsg("ai", `Couldn't save brief: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  function updateBudget(id, val) {
    const budget = Math.max(0, Number(val) || 0);
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, budget, estimated_registrations: c.cpr > 0 ? Math.round(budget / c.cpr) : 0 }
          : c
      )
    );
  }

  function toggleCampaign(id) {
    setCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, selected: !c.selected } : c)));
  }

  async function handleApprovePlan() {
    if (!brief) return;
    setBusy(true);
    try {
      const res = await apiRequest("/campaigns/approve", {
        method: "POST",
        body: JSON.stringify({
          brief_id: brief.id,
          items: campaigns.map((c) => ({ id: c.id, budget: c.budget, selected: c.selected })),
        }),
      });
      setCampaigns(res.campaigns || campaigns);
      const selectedCount = campaigns.filter((c) => c.selected).length;
      pushMsg("user", `Approve campaign plan (${selectedCount} channels selected)`);
      pushMsg("ai", "Campaign plan approved! Generating template ad copy, landing page, and registration form now...");

      const draftRes = await apiRequest(`/drafts/generate/${brief.id}?regenerate=true`, { method: "POST" });
      const list = draftRes.drafts || [];
      setAssets(list);
      setStep("drafts");
      pushMsg("ai", `${list.length} content drafts are ready for your selected channels. Edit, regenerate, and approve each asset below.`);
    } catch (err) {
      pushMsg("ai", `Error approving plan: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  function updateLocalAsset(id, content) {
    setAssets((prev) => prev.map((a) => (a.id === id ? { ...a, content } : a)));
  }

  async function saveAsset(id, content) {
    try {
      const res = await apiRequest(`/drafts/${id}`, {
        method: "PUT",
        body: JSON.stringify({ content }),
      });
      if (res.draft) {
        setAssets((prev) => prev.map((a) => (a.id === id ? res.draft : a)));
        pushMsg("ai", `${res.draft.title}: ${res.message}`);
      }
    } catch (err) {
      pushMsg("ai", err.message);
    }
  }

  async function regenerateAsset(id) {
    try {
      const res = await apiRequest(`/drafts/${id}/regenerate`, { method: "POST" });
      if (res.draft) {
        setAssets((prev) => prev.map((a) => (a.id === id ? res.draft : a)));
        pushMsg("ai", `${res.draft.title} regenerated and revalidated.`);
      }
    } catch (err) {
      pushMsg("ai", err.message);
    }
  }

  async function decideAsset(id, decision) {
    try {
      const res = await apiRequest(`/approvals/${id}/decision`, {
        method: "POST",
        body: JSON.stringify({ decision }),
      });
      if (res.asset) {
        setAssets((prev) => prev.map((a) => (a.id === id ? res.asset : a)));
      }
    } catch (err) {
      pushMsg("ai", err.message);
    }
  }

  async function approveAllValid() {
    for (const a of assets) {
      if (a.approval_status !== "approved" && !(a.validation_errors || []).length) {
        await decideAsset(a.id, "approved");
      }
    }
    pushMsg("ai", "Approved all valid assets!");
  }

  async function goToLaunchStep() {
    if (!brief) return;
    setBusy(true);
    try {
      const status = await apiRequest(`/launch/status/${brief.id}`);
      setReadiness(status);
      setStep("launch");
      pushMsg(
        "ai",
        status.can_launch
          ? "All assets are approved and validated! Review your launch summary below and confirm to go live."
          : `Launch is currently blocked until all assets are approved (${status.approved_assets}/${status.total_assets} approved).`
      );
    } catch (err) {
      pushMsg("ai", err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLaunchConfirmed() {
    if (!brief) return;
    setConfirmLaunch(false);
    setBusy(true);
    try {
      const res = await apiRequest(`/launch/${brief.id}`, { method: "POST" });
      const status = await apiRequest(`/launch/status/${brief.id}`);
      setReadiness(status);
      setStep("done");
      onUpdated?.();
      pushMsg("user", "Confirm & Launch Campaigns");
      pushMsg(
        "ai",
        `🚀 ${res.message} Live channels: ${(res.launched_channels || []).join(", ")}. Everything has been logged in Activity Logs.`
      );
    } catch (err) {
      pushMsg("ai", `Launch blocked: ${err.message}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleChatSend(e) {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    setChatInput("");
    pushMsg("user", text);
    const lower = text.toLowerCase();

    if (lower.includes("approve all") && step === "drafts") {
      await approveAllValid();
    } else if (lower.includes("launch") && brief) {
      await goToLaunchStep();
    } else if (lower.includes("approve") && step === "recommendations") {
      await handleApprovePlan();
    } else {
      pushMsg(
        "ai",
        step === "brief"
          ? "Complete the event brief form above to generate your 360° campaign plan."
          : step === "recommendations"
          ? 'You can edit budgets above or type "approve" to move to content drafts.'
          : step === "drafts"
          ? 'Edit or approve each asset above, or type "approve all" or "launch" when ready.'
          : 'Click "Launch Campaigns" above to publish your approved plan.'
      );
    }
  }

  if (!open) return null;

  const selectedCampaigns = campaigns.filter((c) => c.selected);
  const totalBudget = selectedCampaigns.reduce((s, c) => s + c.budget, 0);
  const expectedRegs = selectedCampaigns.reduce((s, c) => s + c.estimated_registrations, 0);
  const goal = brief?.registration_goal || 0;
  const goalPct = goal > 0 ? Math.min(100, Math.round((expectedRegs / goal) * 100)) : 0;
  const approvedCount = assets.filter((a) => a.approval_status === "approved").length;
  const allApproved = assets.length > 0 && approvedCount === assets.length;

  return (
    <div className="chat-overlay">
      <div className="chat-drawer">
        {/* Header */}
        <div className="chat-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
            <div className="brand-mark">✦</div>
            <div>
              <div className="brand-title">EDMO AI Campaign Assistant</div>
              <div className="brand-sub">
                {brief ? `${brief.event_title} · ${brief.program}` : "New 360° Event Campaign"}
              </div>
            </div>
          </div>

          <button type="button" className="btn-ghost" onClick={onClose}>
            ✕ Close
          </button>
        </div>

        {/* Scrollable Chat Body */}
        <div className="chat-body">
          {messages.map((m) => (
            <div key={m.id} className={`chat-row ${m.sender === "user" ? "chat-user" : "chat-ai"}`}>
              {m.sender === "ai" && <div className="chat-avatar">✦</div>}
              <div className="chat-bubble">{m.text}</div>
            </div>
          ))}

          {/* STEP 1: Event Brief inline card */}
          {step === "brief" && (
            <div className="chat-widget card">
              <form onSubmit={handleBriefSubmit} className="form-grid" style={{ marginTop: 0 }}>
                <label>
                  Event Type *
                  <select
                    value={briefForm.event_type}
                    onChange={(e) => setBriefForm({ ...briefForm, event_type: e.target.value })}
                  >
                    {EVENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </label>
                <label>
                  Program *
                  <input
                    required
                    placeholder="e.g., Online MBA"
                    value={briefForm.program}
                    onChange={(e) => setBriefForm({ ...briefForm, program: e.target.value })}
                  />
                </label>
                <label>
                  Event Title *
                  <input
                    required
                    placeholder="e.g., Fall MBA Info Session"
                    value={briefForm.event_title}
                    onChange={(e) => setBriefForm({ ...briefForm, event_title: e.target.value })}
                  />
                </label>
                <label>
                  Date &amp; Time *
                  <input
                    type="datetime-local"
                    required
                    value={briefForm.event_datetime}
                    onChange={(e) => setBriefForm({ ...briefForm, event_datetime: e.target.value })}
                  />
                </label>
                <label>
                  Target Audience *
                  <input
                    required
                    placeholder="e.g., Working professionals"
                    value={briefForm.target_audience}
                    onChange={(e) => setBriefForm({ ...briefForm, target_audience: e.target.value })}
                  />
                </label>
                <label>
                  Registration Goal *
                  <input
                    type="number"
                    min="0"
                    required
                    value={briefForm.registration_goal}
                    onChange={(e) => setBriefForm({ ...briefForm, registration_goal: Number(e.target.value) })}
                  />
                </label>
                <label>
                  Paid Budget ($) *
                  <input
                    type="number"
                    min="0"
                    required
                    value={briefForm.paid_budget}
                    onChange={(e) => setBriefForm({ ...briefForm, paid_budget: Number(e.target.value) })}
                  />
                </label>
                <div className="form-full">
                  <button type="submit" className="btn btn-full" disabled={busy}>
                    {busy ? "Generating Plan..." : "Save Brief & Generate Recommendations →"}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* STEP 2: Recommendations inline card */}
          {step === "recommendations" && campaigns.length > 0 && (
            <div className="chat-widget card" style={{ display: "grid", gap: "1rem" }}>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-value">${totalBudget.toLocaleString()}</div>
                  <div className="kpi-label">Selected Budget</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-value">{expectedRegs}</div>
                  <div className="kpi-label">Est. Registrations</div>
                </div>
                <div className="kpi-card kpi-wide">
                  <div className="progress-header">
                    <span className="font-medium">Goal Progress</span>
                    <span><strong>{expectedRegs}</strong> / {goal} ({goalPct}%)</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${goalPct}%` }} />
                  </div>
                </div>
              </div>

              <div className="rec-grid">
                {campaigns.map((c) => (
                  <div key={c.id} className={`card rec-card ${c.selected ? "" : "rec-muted"}`} style={{ padding: "1rem" }}>
                    <div className="rec-top">
                      <span className="font-medium">{c.icon} {c.channel}</span>
                      <label className="checkbox-label">
                        <input type="checkbox" checked={c.selected} onChange={() => toggleCampaign(c.id)} />
                        Select
                      </label>
                    </div>
                    <p className="muted" style={{ fontSize: "0.82rem" }}><strong>Audience:</strong> {c.target_audience}</p>
                    <p className="muted" style={{ fontSize: "0.82rem" }}>{c.reason}</p>
                    <div className="rec-metrics">
                      <label>
                        Budget ($)
                        <input type="number" min="0" value={c.budget} onChange={(e) => updateBudget(c.id, e.target.value)} />
                      </label>
                      <div><span className="field-label">CPR</span><div className="metric-num">${c.cpr}</div></div>
                      <div><span className="field-label">Regs</span><div className="metric-num">{c.estimated_registrations}</div></div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="approve-bar">
                <button type="button" className="btn" disabled={busy || selectedCampaigns.length === 0} onClick={handleApprovePlan}>
                  Approve Campaign Plan &amp; Generate Drafts →
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Drafts + Validation + Approvals inline card */}
          {step === "drafts" && assets.length > 0 && (
            <div className="chat-widget card" style={{ display: "grid", gap: "1rem" }}>
              <div className="rec-top">
                <span className="font-medium">Content Drafts &amp; Approvals ({approvedCount}/{assets.length} Approved)</span>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button type="button" className="btn-ghost" onClick={approveAllValid}>
                    Approve All Valid
                  </button>
                  <button type="button" className="btn" onClick={goToLaunchStep}>
                    Proceed to Launch →
                  </button>
                </div>
              </div>

              <div className="rec-grid">
                {assets.map((a) => {
                  const isApproved = a.approval_status === "approved";
                  const hasErrors = (a.validation_errors || []).length > 0;
                  const isForm = a.asset_type === "registration_form";
                  const isLanding = a.asset_type === "landing_page";
                  const parsedForm = isForm ? safeParse(a.content, { fields: [] }) : null;
                  const parsedLanding = isLanding ? safeParse(a.content, {}) : null;

                  return (
                    <div key={a.id} className="card rec-card" style={{ padding: "1rem" }}>
                      <div className="rec-top">
                        <span className="font-medium">{a.title}</span>
                        <span className={`badge ${isApproved ? "badge-success" : ""}`}>{a.approval_status}</span>
                      </div>

                      {AD_TYPES.includes(a.asset_type) ? (
                        <textarea
                          rows={5}
                          value={a.content}
                          onChange={(e) => updateLocalAsset(a.id, e.target.value)}
                        />
                      ) : isLanding ? (
                        <div style={{ fontSize: "0.84rem", display: "grid", gap: "0.35rem" }}>
                          <strong>{parsedLanding.heading}</strong>
                          <span style={{ color: "var(--primary)" }}>{parsedLanding.subheading}</span>
                          <p className="muted">{parsedLanding.description}</p>
                          <span className="badge" style={{ width: "fit-content" }}>CTA: {parsedLanding.cta}</span>
                        </div>
                      ) : (
                        <div style={{ fontSize: "0.84rem", display: "grid", gap: "0.35rem" }}>
                          {(parsedForm.fields || []).map((f) => (
                            <div key={f.name}>• {f.label} ({f.type})</div>
                          ))}
                          <button
                            type="button"
                            className="btn-ghost"
                            onClick={() => {
                              const hasConsent = (parsedForm.fields || []).some((f) => f.name === "email_consent");
                              const nextFields = hasConsent
                                ? parsedForm.fields.filter((f) => f.name !== "email_consent")
                                : [
                                    ...parsedForm.fields,
                                    { name: "email_consent", label: "Email marketing consent", type: "checkbox", required: false },
                                  ];
                              saveAsset(a.id, JSON.stringify({ fields: nextFields }));
                            }}
                          >
                            {(parsedForm.fields || []).some((f) => f.name === "email_consent")
                              ? "Remove Consent (Test Validation)"
                              : "Add Email Consent"}
                          </button>
                        </div>
                      )}

                      {hasErrors && (
                        <ul className="validation-box">
                          {a.validation_errors.map((e, i) => <li key={i}>{e}</li>)}
                        </ul>
                      )}

                      <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "auto" }}>
                        {AD_TYPES.includes(a.asset_type) && (
                          <button type="button" className="btn-ghost" onClick={() => saveAsset(a.id, a.content)}>
                            Save
                          </button>
                        )}
                        {!isApproved && (
                          <button type="button" className="btn-ghost" onClick={() => regenerateAsset(a.id)}>
                            Regenerate
                          </button>
                        )}
                        <button
                          type="button"
                          className="btn"
                          style={{ padding: "0.45rem 0.85rem", fontSize: "0.82rem" }}
                          disabled={hasErrors || isApproved}
                          onClick={() => decideAsset(a.id, "approved")}
                        >
                          {isApproved ? "Approved" : "Approve"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="approve-bar">
                <button type="button" className="btn" onClick={goToLaunchStep}>
                  {allApproved ? "All Approved — Review & Launch →" : "Check Launch Readiness →"}
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Launch inline card */}
          {(step === "launch" || step === "done") && readiness && (
            <div className="chat-widget card" style={{ display: "grid", gap: "1rem" }}>
              <div className="kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-value">${readiness.total_budget.toLocaleString()}</div>
                  <div className="kpi-label">Total Budget</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-value">{readiness.estimated_registrations}</div>
                  <div className="kpi-label">Est. Registrations</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-value">{readiness.selected_campaigns.length}</div>
                  <div className="kpi-label">Selected Channels</div>
                </div>
                <div className="kpi-card">
                  <div className="kpi-value">{readiness.approved_assets}/{readiness.total_assets}</div>
                  <div className="kpi-label">Approved Assets</div>
                </div>
              </div>

              {readiness.unapproved_assets?.length > 0 && (
                <div className="validation-box">
                  <strong>Launch blocked — unapproved:</strong> {readiness.unapproved_assets.join(", ")}
                </div>
              )}

              {confirmLaunch ? (
                <div className="card" style={{ background: "var(--primary-soft)", borderColor: "var(--primary)" }}>
                  <p className="font-medium" style={{ margin: "0 0 0.75rem" }}>
                    Confirm launching {readiness.selected_campaigns.length} campaigns (${readiness.total_budget.toLocaleString()} budget)?
                  </p>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button type="button" className="btn" onClick={handleLaunchConfirmed}>
                      Confirm &amp; Launch Now
                    </button>
                    <button type="button" className="btn-ghost" onClick={() => setConfirmLaunch(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="approve-bar">
                  {!readiness.can_launch && (
                    <button type="button" className="btn-ghost" onClick={() => setStep("drafts")}>
                      ← Back to Approvals
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn"
                    disabled={!readiness.can_launch || readiness.launched}
                    onClick={() => setConfirmLaunch(true)}
                  >
                    {readiness.launched ? "Campaigns Launched ✓" : "Launch Campaigns"}
                  </button>
                </div>
              )}
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Bottom EDMO AI Input Bar (matches reference screenshot!) */}
        <form className="chat-input-bar" onSubmit={handleChatSend}>
          <input
            type="text"
            placeholder="Message EDMO AI (e.g., 'approve all', 'launch')..."
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
          />
          <button type="submit" className="chat-send-btn" title="Send">
            ✦
          </button>
        </form>
      </div>
    </div>
  );
}
