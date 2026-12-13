// src/features/business/pages/ListingNew.tsx
import { useState } from "react";

import type { Business } from "../../individual/api/businesses";
import type { Listing } from "../api/listings";
import ListingNewDetails from "./ListingNewDetails";
import ListingNewImages from "./ListingNewImages";

import "./listingnew.css";

type Props = {
  business: Business;
  onCreated?: () => void;
};

type Step = "details" | "images";

export default function ListingNew({ business, onCreated }: Props) {
  const [step, setStep] = useState<Step>("details");
  const [createdListing, setCreatedListing] = useState<Listing | null>(null);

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
          onDone={() => onCreated?.()}
          onSkip={() => onCreated?.()}
        />
      )}
    </div>
  );
}