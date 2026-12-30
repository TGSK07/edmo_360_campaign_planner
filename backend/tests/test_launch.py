from fastapi.testclient import TestClient

from app.main import app


def _marketing_headers(client: TestClient) -> dict[str, str]:
    res = client.post(
        "/api/auth/login",
        json={"email": "marketing@edmo.edu", "password": "password123"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_campaign_launch_restrictions_and_audit_logs():
    with TestClient(app) as client:
        headers = _marketing_headers(client)

        brief = client.post(
            "/api/briefs/",
            headers=headers,
            json={
                "event_type": "Open House",
                "program": "MS Data Science",
                "event_title": "Launch Gate Test",
                "event_datetime": "2026-12-31T18:00",
                "target_audience": "STEM graduates",
                "registration_goal": 80,
                "paid_budget": 1200,
            },
        ).json()["brief"]

        # Generate and approve campaign plan
        recs = client.post(
            f"/api/campaigns/recommendations/{brief['id']}", headers=headers
        ).json()["recommendations"]
        approve_plan = client.post(
            "/api/campaigns/approve",
            headers=headers,
            json={
                "brief_id": brief["id"],
                "items": [{"id": c["id"], "budget": c["budget"], "selected": True} for c in recs],
            },
        )
        assert approve_plan.status_code == 200

        # Generate drafts (all start as pending)
        drafts = client.post(
            f"/api/drafts/generate/{brief['id']}", headers=headers
        ).json()["drafts"]

        # Launch must be blocked while assets are unapproved
        blocked_launch = client.post(f"/api/launch/{brief['id']}", headers=headers)
        assert blocked_launch.status_code == 400

        # Approve all assets
        for asset in drafts:
            res = client.post(
                f"/api/approvals/{asset['id']}/decision",
                headers=headers,
                json={"decision": "approved"},
            )
            assert res.status_code == 200

        # Launch now succeeds
        launched = client.post(f"/api/launch/{brief['id']}", headers=headers)
        assert launched.status_code == 200
        assert launched.json()["status"] == "Launched"

        # Audit logs recorded campaign approval, asset approvals, and launch
        logs = client.get("/api/audit/", headers=headers).json()["logs"]
        actions = {log["action"] for log in logs}
        assert "Campaign Plan Approved" in actions
        assert "Asset Approved" in actions
        assert "Campaign Launched" in actions
