import { useOutletContext } from "react-router-dom";
import type { Business } from "../../individual/api/businesses";

type Ctx = { business: Business | undefined };

export default function BusinessProfile() {
  const { business } = useOutletContext<Ctx>();
  if (!business) return null;
  return (
    <div style={{ padding: "2rem" }}>
      <h2>{business.name}</h2>
      <p>Category: {business.category?.name ?? "Uncategorised"}</p>
      <p>Location: {business.location ?? "—"}</p>
      <p>Email: {business.email ?? "—"}</p>
    </div>
  );
}