from fastapi.testclient import TestClient

from app.main import app


def _marketing_headers(client: TestClient) -> dict[str, str]:
    res = client.post(
        "/api/auth/login",
        json={"email": "marketing@edmo.edu", "password": "password123"},
    )
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_asset_approval_workflow():
    with TestClient(app) as client:
        headers = _marketing_headers(client)

        brief = client.post(
            "/api/briefs/",
            headers=headers,
            json={
                "event_type": "Webinar",
                "program": "Online MBA",
                "event_title": "MBA Approval Test",
                "event_datetime": "2026-12-31T16:00",
                "target_audience": "Working professionals",
                "registration_goal": 100,
                "paid_budget": 1000,
            },
        ).json()["brief"]

        drafts = client.post(f"/api/drafts/generate/{brief['id']}", headers=headers).json()["drafts"]
        meta_asset = next(d for d in drafts if d["asset_type"] == "meta_ads")

        # Invalid content blocks approval
        client.put(
            f"/api/drafts/{meta_asset['id']}",
            headers=headers,
            json={"content": "Join now for guaranteed admission!"},
        )
        blocked = client.post(
            f"/api/approvals/{meta_asset['id']}/decision",
            headers=headers,
            json={"decision": "approved"},
        )
        assert blocked.status_code == 400

        # Valid edit allows approval
        client.put(
            f"/api/drafts/{meta_asset['id']}",
            headers=headers,
            json={"content": "Join our MBA Webinar to explore curriculum and scholarships."},
        )
        approved = client.post(
            f"/api/approvals/{meta_asset['id']}/decision",
            headers=headers,
            json={"decision": "approved"},
        )
        assert approved.status_code == 200
        assert approved.json()["asset"]["approval_status"] == "approved"

        # Editing an approved asset resets status to pending
        edited = client.put(
            f"/api/drafts/{meta_asset['id']}",
            headers=headers,
            json={"content": "Updated copy for our MBA Webinar."},
        )
        assert edited.status_code == 200
        assert edited.json()["draft"]["approval_status"] == "pending"
