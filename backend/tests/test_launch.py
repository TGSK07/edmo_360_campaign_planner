from app.services.launch_service import can_launch_campaign


def test_can_launch_campaign_ready_and_approved():
    assert can_launch_campaign("ready", True) is True


def test_cannot_launch_campaign_unapproved():
    assert can_launch_campaign("ready", False) is False
