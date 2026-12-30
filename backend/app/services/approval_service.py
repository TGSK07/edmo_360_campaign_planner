VALID_DECISIONS = {"approved", "rejected", "changes_requested"}


def decide_approval(current_status: str, decision: str) -> str:
    if decision not in VALID_DECISIONS:
        raise ValueError(f"Unsupported approval decision: {decision}")
    return decision
