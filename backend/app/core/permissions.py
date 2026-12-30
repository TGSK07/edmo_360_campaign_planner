from enum import Enum


class Role(str, Enum):
    MARKETING_USER = "marketing_user"
    ADMISSIONS_ADVISOR = "admissions_advisor"


ROLE_LABELS: dict[Role, str] = {
    Role.MARKETING_USER: "Marketing User",
    Role.ADMISSIONS_ADVISOR: "Admissions Advisor",
}


def has_planner_access(role: str | Role) -> bool:
    role_value = role.value if isinstance(role, Role) else role
    return role_value == Role.MARKETING_USER.value
