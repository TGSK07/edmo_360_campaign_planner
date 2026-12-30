import json

from app.services.validation_service import validate_asset_content


def test_google_headline_character_limit():
    too_long = "Headlines:\n- This Google headline is way longer than thirty characters"
    valid = "Headlines:\n- MBA Open House | Register"
    assert len(validate_asset_content("google_ads", too_long)) == 1
    assert validate_asset_content("google_ads", valid) == []


def test_google_description_character_limit():
    too_long = "Descriptions:\n- " + ("A" * 95)
    valid = "Descriptions:\n- Join our live MBA webinar and explore scholarships."
    assert len(validate_asset_content("google_ads", too_long)) == 1
    assert validate_asset_content("google_ads", valid) == []


def test_admission_promise_validation():
    errors = validate_asset_content("meta_ads", "Register now for guaranteed admission this fall!")
    assert any("admission" in e.lower() for e in errors)


def test_guaranteed_outcome_validation():
    errors = validate_asset_content("linkedin_ads", "Our MBA gives you 100% placement and a guaranteed job.")
    assert any("outcome" in e.lower() or "placement" in e.lower() for e in errors)


def test_email_consent_validation():
    missing_consent = json.dumps({"fields": [{"name": "email", "type": "email"}]})
    with_consent = json.dumps(
        {"fields": [{"name": "email_consent", "label": "Email consent", "type": "checkbox"}]}
    )
    assert len(validate_asset_content("registration_form", missing_consent)) == 1
    assert validate_asset_content("registration_form", with_consent) == []
