// src/features/business/components/BusinessListings.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import type { Business } from "../../individual/api/businesses";
import ListingAll from "./ListingAll";
import ListingNew from "./ListingNew";

import "./businesslistings.css";

type Ctx = { business: Business | undefined };
type Tab = "all" | "new";

function BusinessListings() {
  const { business } = useOutletContext<Ctx>();
  const [tab, setTab] = useState<Tab>("all");

  return (
    <div className="overall-business-listing-container">
      <div className="business-listing-header">
        <ul>
          <li
            className={tab === "all" ? "is-active" : ""}
            onClick={() => setTab("all")}
          >
            My listings
          </li>
          <li
            className={tab === "new" ? "is-active" : ""}
            onClick={() => setTab("new")}
          >
            New Listing
          </li>
        </ul>
      </div>

      <div className="renderd-busines-listing-components" key={tab}>
        {tab === "all"
          ? business && <ListingAll business={business} />
          : business && (
              <ListingNew
                business={business}
                onCreated={() => setTab("all")}
              />
            )}
      </div>
    </div>
  );
}

export default BusinessListings;