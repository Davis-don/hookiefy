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

  if (!business) return null;

  return (
    <div className="overall-business-listing-container">
      <div className="business-listing-header">
        <ul role="tablist" aria-label="Listings">
          <li>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "all"}
              className={`business-listing-tab${
                tab === "all" ? " is-active" : ""
              }`}
              onClick={() => setTab("all")}
            >
              My listings
            </button>
          </li>

          <li>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "new"}
              className={`business-listing-tab${
                tab === "new" ? " is-active" : ""
              }`}
              onClick={() => setTab("new")}
            >
              New Listing
            </button>
          </li>
        </ul>
      </div>

      <div className="business-listing-body" key={tab}>
        {tab === "all" ? (
          <ListingAll business={business} />
        ) : (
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