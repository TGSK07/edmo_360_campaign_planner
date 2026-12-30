import json
from typing import Any

from app.generators.base import ContentGenerator


class TemplateGenerator(ContentGenerator):
    """Deterministic template-based content generator (no external LLM)."""

    def generate(self, brief_data: dict[str, Any]) -> list[dict[str, Any]]:
        title = brief_data.get("event_title", "Upcoming Event")
        program = brief_data.get("program", "Graduate Program")
        event_type = brief_data.get("event_type", "Webinar")
        dt = str(brief_data.get("event_datetime", "TBD")).replace("T", " ")
        audience = brief_data.get("target_audience", "prospective students")

        landing_page = {
            "heading": f"{title}: Advance Your Future in {program}",
            "subheading": f"Join our live {event_type} on {dt} designed for {audience}.",
            "description": (
                f"Discover how our {program} prepares {audience} for next-level career growth. "
                f"Meet faculty, explore curriculum highlights, and get live answers on admissions and scholarships."
            ),
            "benefits": [
                f"Live Q&A with {program} faculty and admissions advisors",
                "Step-by-step admissions timeline and scholarship overview",
                "Actionable career outcomes and alumni insights",
            ],
            "cta": f"Reserve Your Spot for {title}",
        }

        registration_form = {
            "fields": [
                {"name": "full_name", "label": "Full Name", "type": "text", "required": True},
                {"name": "email", "label": "Email", "type": "email", "required": True},
                {"name": "phone", "label": "Phone Number", "type": "tel", "required": True},
                {
                    "name": "program",
                    "label": "Program of Interest",
                    "type": "text",
                    "default": program,
                    "required": True,
                },
                {
                    "name": "email_consent",
                    "label": "I agree to receive email marketing updates about EDMO programs and events.",
                    "type": "checkbox",
                    "required": False,
                },
            ]
        }

        return [
            {
                "asset_type": "meta_ads",
                "title": "Meta Ads Copy",
                "content": (
                    f"Ready for your next step in {program}? Join {title} ({event_type}) on {dt}. "
                    f"Built for {audience}—learn about curriculum, admissions, and scholarships. Register free today!"
                ),
            },
            {
                "asset_type": "linkedin_ads",
                "title": "LinkedIn Ads Copy",
                "content": (
                    f"Attention {audience}: Accelerate your career with {program}. "
                    f"Attend our {title} {event_type} on {dt} to connect with program leaders and explore flexible pathways. "
                    f"Save your seat now."
                ),
            },
            {
                "asset_type": "google_ads",
                "title": "Google Ads Headlines & Descriptions",
                "content": (
                    f"Headlines:\n"
                    f"- {f'{program} {event_type}'[:30]}\n"
                    f"- {f'{title}'[:30]}\n"
                    f"- {f'Explore {program}'[:30]}\n\n"
                    f"Descriptions:\n"
                    f"- {f'Live {event_type} for {audience}. Learn about curriculum & tuition.'[:90]}\n"
                    f"- {f'Reserve your spot for {title} and connect with {program} advisors.'[:90]}"
                ),
            },
            {
                "asset_type": "retargeting",
                "title": "Retargeting Copy",
                "content": (
                    f"Still considering {program}? Spots are filling fast for {title} on {dt}. "
                    f"Complete your free registration in 30 seconds and get all your questions answered live."
                ),
            },
            {
                "asset_type": "email",
                "title": "Email Marketing Copy",
                "content": (
                    f"Subject: You're Invited: {title} ({program})\n\n"
                    f"Hi there,\n\n"
                    f"We're hosting a live {event_type} on {dt} tailored for {audience} exploring {program}.\n\n"
                    f"Join us to review curriculum highlights, scholarship options, and admissions tips.\n\n"
                    f"CTA: Register Now ->"
                ),
            },
            {
                "asset_type": "landing_page",
                "title": "Landing Page",
                "content": json.dumps(landing_page),
            },
            {
                "asset_type": "registration_form",
                "title": "Registration Form",
                "content": json.dumps(registration_form),
            },
        ]
