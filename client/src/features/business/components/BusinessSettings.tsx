import { useOutletContext } from "react-router-dom";
import type { Business } from "../../individual/api/businesses";

type Ctx = { business: Business | undefined };

export default function BusinessSettings() {
  const { business } = useOutletContext<Ctx>();
  if (!business) return null;
  return (
    <div style={{ padding: "2rem" }}>
      <h2>Business settings</h2>
      <p>{business.name}</p>
    </div>
  );
}