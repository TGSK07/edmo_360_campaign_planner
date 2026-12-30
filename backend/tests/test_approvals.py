import pytest

from app.services.approval_service import decide_approval


def test_decide_approval_valid():
    assert decide_approval("pending", "approved") == "approved"


def test_decide_approval_invalid():
    with pytest.raises(ValueError):
        decide_approval("pending", "unknown")
