def validate_brief(title: str, objective: str, budget: int) -> list[str]:
    errors: list[str] = []
    if not title or not title.strip():
        errors.append("Brief title is required.")
    if not objective or not objective.strip():
        errors.append("Brief objective is required.")
    if budget < 0:
        errors.append("Budget cannot be negative.")
    return errors
