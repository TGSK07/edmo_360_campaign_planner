import json
import re

ADMISSION_GUARANTEE_PATTERNS = [
    r"\bguaranteed\s+admission\b",
    r"\badmission\s+guaranteed\b",
    r"\b100%\s+admission\b",
    r"\bpromise[ds]?\s+admission\b",
    r"\bguaranteed\s+acceptance\b",
    r"\bacceptance\s+guaranteed\b",
    r"\bautomatic\s+admission\b",
]

GUARANTEED_OUTCOME_PATTERNS = [
    r"\bguaranteed\s+job\b",
    r"\bjob\s+guarantee[ds]?\b",
    r"\bguaranteed\s+placement\b",
    r"\b100%\s+placement\b",
    r"\bguaranteed\s+salary\b",
    r"\bguaranteed\s+outcomes?\b",
    r"\bguaranteed\s+career\b",
    r"\b100%\s+employment\b",
]


def validate_brief(event_title: str, registration_goal: int, paid_budget: int) -> list[str]:
    errors: list[str] = []
    if not event_title or not event_title.strip():
        errors.append("Event title is required.")
    if registration_goal < 0:
        errors.append("Registration goal cannot be negative.")
    if paid_budget < 0:
        errors.append("Paid budget cannot be negative.")
    return errors


def validate_asset_content(asset_type: str, content: str) -> list[str]:
    errors: list[str] = []
    text = content or ""

    # 1. Block admission guarantees / promises
    for pattern in ADMISSION_GUARANTEE_PATTERNS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            errors.append("Content cannot include admission guarantees or promises.")
            break

    # 2. Block guaranteed outcomes
    for pattern in GUARANTEED_OUTCOME_PATTERNS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            errors.append("Content cannot promise guaranteed career or placement outcomes.")
            break

    # 3. Google Ads character limits (Headline <= 30, Description <= 90)
    if asset_type == "google_ads":
        section = None
        for raw_line in text.splitlines():
            line = raw_line.strip()
            lower = line.lower()
            if lower.startswith("headlines"):
                section = "headline"
                continue
            if lower.startswith("descriptions"):
                section = "description"
                continue
            if not line.startswith("-"):
                continue

            item = line.lstrip("-").strip()
            if section == "headline" and len(item) > 30:
                errors.append(
                    f"Google headline exceeds 30 characters ({len(item)} chars): '{item[:25]}...'"
                )
            elif section == "description" and len(item) > 90:
                errors.append(
                    f"Google description exceeds 90 characters ({len(item)} chars): '{item[:35]}...'"
                )

    # 4. Require email consent checkbox in registration form
    if asset_type == "registration_form":
        try:
            data = json.loads(text)
            fields = data.get("fields", [])
            has_consent = any(
                f.get("type") == "checkbox"
                and ("consent" in str(f.get("name", "")).lower() or "consent" in str(f.get("label", "")).lower())
                for f in fields
            )
            if not has_consent:
                errors.append("Registration form must include an email marketing consent checkbox.")
        except (ValueError, TypeError):
            errors.append("Registration form format is invalid.")

    return errors
