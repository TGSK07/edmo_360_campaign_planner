from app.core.permissions import Role, has_permission


def test_admin_permissions():
    assert has_permission(Role.ADMIN, "campaign:launch") is True


def test_viewer_permissions():
    assert has_permission(Role.VIEWER, "brief:write") is False
    assert has_permission(Role.VIEWER, "audit:read") is True
