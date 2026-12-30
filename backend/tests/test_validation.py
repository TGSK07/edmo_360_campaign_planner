import json

from app.services.validation_service import validate_asset_content, validate_brief


def test_validate_brief_valid():
    assert validate_brief("Fall MBA Open House", 150, 5000) == []


def test_validate_brief_invalid():
    errors = validate_brief("", -5, -10)
    assert len(errors) == 3


def test_google_ads_limits():
    invalid_copy = (
        "Headlines:\n"
        "- This Google headline is way longer than thirty characters\n\n"
        "Descriptions:\n"
        "- " + ("A" * 95)
    )
    errors = validate_asset_content("google_ads", invalid_copy)
    assert len(errors) == 2


def test_blocks_admission_guarantees_and_outcomes():
    errors = validate_asset_content(
        "meta_ads",
        "Join now for guaranteed admission and 100% placement after graduation!",
    )
    assert len(errors) == 2


def test_requires_email_consent_checkbox():
    missing_consent = json.dumps({"fields": [{"name": "email", "type": "email"}]})
    assert len(validate_asset_content("registration_form", missing_consent)) == 1

    with_consent = json.dumps(
        {"fields": [{"name": "email_consent", "label": "Email consent", "type": "checkbox"}]}
    )
    assert validate_asset_content("registration_form", with_consent) == []
