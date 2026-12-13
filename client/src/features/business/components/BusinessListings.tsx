import { useOutletContext } from "react-router-dom";
import type { Business } from "../../individual/api/businesses";

type Ctx = { business: Business | undefined };

export default function BusinessListings() {
  const { business } = useOutletContext<Ctx>();
  if (!business) return null;
  return (
    <div style={{ padding: "2rem" }}>
      <h2>{business.name}</h2>
      <p>{business.description || "No description yet."}</p>
    </div>
  );
}