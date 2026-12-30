from sqlalchemy.orm import Session

from app.models.brief import Brief
from app.models.campaign import Campaign

CHANNEL_BLUEPRINTS = [
    {
        "channel": "Meta Ads",
        "icon": "📱",
        "cpr": 18,
        "share": 0.28,
        "audience_fmt": "{audience} & lookalike prospects on Facebook/Instagram",
        "reason": "High reach and visual storytelling to drive top-of-funnel registrations for {program}.",
    },
    {
        "channel": "LinkedIn",
        "icon": "💼",
        "cpr": 35,
        "share": 0.26,
        "audience_fmt": "Career-focused {audience} filtered by job title & industry",
        "reason": "Precise professional targeting ideal for {program} decision-makers and working learners.",
    },
    {
        "channel": "Google Search",
        "icon": "🔍",
        "cpr": 25,
        "share": 0.24,
        "audience_fmt": "High-intent searchers actively researching {program}",
        "reason": "Captures prospective students actively searching for {event_type}s and degree programs.",
    },
    {
        "channel": "Retargeting",
        "icon": "🎯",
        "cpr": 12,
        "share": 0.14,
        "audience_fmt": "Past website visitors & incomplete {program} inquiries",
        "reason": "Lowest paid cost per registration by converting warm prospects already familiar with EDMO.",
    },
    {
        "channel": "Email",
        "icon": "✉️",
        "cpr": 5,
        "share": 0.04,
        "audience_fmt": "Existing CRM inquiry pool interested in {program}",
        "reason": "Direct, high-conversion outreach to nurtured leads ahead of the {event_type}.",
    },
    {
        "channel": "Organic Social",
        "icon": "🌐",
        "cpr": 8,
        "share": 0.04,
        "audience_fmt": "University followers, alumni networks & {audience}",
        "reason": "Builds authentic social proof and community shares around {event_title}.",
    },
]


def list_campaigns(db: Session, brief_id: int | None = None) -> list[Campaign]:
    query = db.query(Campaign)
    if brief_id is not None:
        query = query.filter(Campaign.brief_id == brief_id)
    return query.order_by(Campaign.id.asc()).all()


def get_or_generate_recommendations(db: Session, brief: Brief) -> list[Campaign]:
    existing = list_campaigns(db, brief.id)
    if existing:
        return existing

    total_budget = max(brief.paid_budget or 0, 1000)
    created: list[Campaign] = []
    for bp in CHANNEL_BLUEPRINTS:
        budget = round(total_budget * bp["share"])
        est_regs = round(budget / bp["cpr"]) if bp["cpr"] > 0 else 0
        campaign = Campaign(
            brief_id=brief.id,
            name=f"{brief.event_title} — {bp['channel']}",
            channel=bp["channel"],
            icon=bp["icon"],
            target_audience=bp["audience_fmt"].format(
                audience=brief.target_audience,
                program=brief.program,
            ),
            reason=bp["reason"].format(
                program=brief.program,
                event_type=brief.event_type,
                event_title=brief.event_title,
            ),
            budget=budget,
            cpr=bp["cpr"],
            estimated_registrations=est_regs,
            selected=True,
            status="recommended",
        )
        db.add(campaign)
        created.append(campaign)

    db.commit()
    for c in created:
        db.refresh(c)
    return created
