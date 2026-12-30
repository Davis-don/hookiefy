// src/features/business/components/BusinessListings.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import type { Business } from "../../individual/api/businesses";
import ListingAll from "./ListingAll";
import ListingNew from "./ListingNew";

import "./businesslistings.css";

type Ctx = { business: Business | undefined };

function BusinessListings() {
  const { business } = useOutletContext<Ctx>();
  const [mountListingAll, setMountListingAll] = useState(true);

  return (
    <div className="overall-business-listing-container">
      <div className="business-listing-header">
        <ul>
          <li
            className={mountListingAll ? "is-active" : ""}
            onClick={() => setMountListingAll(true)}
          >
            My listings
          </li>
          <li
            className={!mountListingAll ? "is-active" : ""}
            onClick={() => setMountListingAll(false)}
          >
            New Listing
          </li>
        </ul>
      </div>

      <div className="renderd-busines-listing-components">
        {mountListingAll
          ? business && <ListingAll business={business} />
          : business && (
              <ListingNew
                business={business}
                onCreated={() => setMountListingAll(true)}
              />
            )}
      </div>
    </div>
  );
}

export default BusinessListings;