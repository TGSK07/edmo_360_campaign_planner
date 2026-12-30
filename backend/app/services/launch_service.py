def can_launch_campaign(campaign_status: str, all_assets_approved: bool) -> bool:
    return campaign_status == "ready" and all_assets_approved
