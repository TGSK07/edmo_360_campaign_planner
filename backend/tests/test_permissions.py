from fastapi.testclient import TestClient

from app.core.permissions import Role, has_planner_access
from app.main import app


def test_role_planner_access():
    assert has_planner_access(Role.MARKETING_USER) is True
    assert has_planner_access(Role.ADMISSIONS_ADVISOR) is False


def test_unauthenticated_blocked_from_planner():
    with TestClient(app) as client:
        response = client.get("/api/briefs/")
        assert response.status_code == 401


def test_marketing_user_gets_full_access():
    with TestClient(app) as client:
        login = client.post(
            "/api/auth/login",
            json={"email": "marketing@edmo.edu", "password": "password123"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        assert client.get("/api/auth/me", headers=headers).status_code == 200
        assert client.get("/api/briefs/", headers=headers).status_code == 200
        assert client.get("/api/campaigns/", headers=headers).status_code == 200
        assert client.get("/api/drafts/", headers=headers).status_code == 200
        assert client.get("/api/approvals/", headers=headers).status_code == 200
        assert client.get("/api/audit/", headers=headers).status_code == 200


def test_admissions_advisor_blocked_from_planner():
    with TestClient(app) as client:
        login = client.post(
            "/api/auth/login",
            json={"email": "advisor@edmo.edu", "password": "password123"},
        )
        assert login.status_code == 200
        token = login.json()["access_token"]
        headers = {"Authorization": f"Bearer {token}"}

        # Can inspect own identity, but blocked from all planner endpoints
        me = client.get("/api/auth/me", headers=headers)
        assert me.status_code == 200
        assert me.json()["role"] == Role.ADMISSIONS_ADVISOR.value

        assert client.get("/api/briefs/", headers=headers).status_code == 403
        assert client.get("/api/campaigns/", headers=headers).status_code == 403
        assert client.get("/api/drafts/", headers=headers).status_code == 403
        assert client.get("/api/approvals/", headers=headers).status_code == 403
        assert client.get("/api/audit/", headers=headers).status_code == 403
