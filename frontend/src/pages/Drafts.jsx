import { useEffect, useState } from "react";
import { apiRequest } from "../api/client";

export default function Drafts() {
  const [drafts, setDrafts] = useState([]);

  useEffect(() => {
    apiRequest("/drafts/")
      .then((data) => setDrafts(data.drafts || []))
      .catch(() => setDrafts([]));
  }, []);

  return (
    <section>
      <h2>Asset Drafts</h2>
      {drafts.length === 0 ? (
        <p>No drafts available.</p>
      ) : (
        <ul>
          {drafts.map((d) => (
            <li key={d.id}>{d.content}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
