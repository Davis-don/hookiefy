// src/features/business/components/BusinessListings.tsx
import { useState } from "react";

import ListingAll from "./ListingAll";
import ListingNew from "./ListingNew";

import "./businesslistings.css";

function BusinessListings() {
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
        {mountListingAll && <ListingAll />}
        {!mountListingAll && (
          <ListingNew onListingCreated={() => setMountListingAll(true)} />
        )}
      </div>
    </div>
  );
}

export default BusinessListings;