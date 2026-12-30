from app.services.validation_service import validate_brief


def test_validate_brief_valid():
    assert validate_brief("Q3 Launch", "Increase signups", 5000) == []


def test_validate_brief_invalid():
    errors = validate_brief("", "", -10)
    assert len(errors) == 3
