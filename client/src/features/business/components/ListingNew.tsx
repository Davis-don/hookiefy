// src/features/business/pages/ListingNew.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import type { Business } from "../../individual/api/businesses";
import type { Listing } from "../api/listings";
import ListingNewDetails from "./ListingNewDetails";
import ListingNewImages from "./ListingNewImages";

import "./listingnew.css";

type Ctx = {
  business: Business | undefined;
  /** Optional — BusinessListings can pass this via context if it
   *  wants to be notified when a new listing is created. */
  onListingCreated?: () => void;
};

type Step = "details" | "images";

export default function ListingNew() {
  const { business, onListingCreated } = useOutletContext<Ctx>();
  const [step, setStep] = useState<Step>("details");
  const [createdListing, setCreatedListing] = useState<Listing | null>(null);

  if (!business) return null;

  return (
    <div className="listingnew">
      {step === "details" && (
        <ListingNewDetails
          business={business}
          onCreated={(listing) => {
            setCreatedListing(listing);
            setStep("images");
          }}
        />
      )}

      {step === "images" && createdListing && (
        <ListingNewImages
          listing={createdListing}
          onDone={() => onListingCreated?.()}
          onSkip={() => onListingCreated?.()}
        />
      )}
    </div>
  );
}