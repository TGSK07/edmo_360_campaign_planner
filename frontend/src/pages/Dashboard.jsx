import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function Dashboard() {
  const [campaigns, setCampaigns] = useState([]);

  useEffect(() => {
    apiRequest("/campaigns/")
      .then((data) => setCampaigns(data.campaigns || []))
      .catch(() => setCampaigns([]));
  }, []);

  return (
    <section>
      <h2>Campaign Dashboard</h2>
      {campaigns.length === 0 ? (
        <p>No campaigns yet. Create a brief to get started.</p>
      ) : (
        <ul>
          {campaigns.map((c) => (
            <li key={c.id}>{c.name}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
