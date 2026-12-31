// src/features/business/pages/ListingNew.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import type { Business } from "../../individual/api/businesses";
import type { CreateListingPayload } from "../api/listings";
import ListingNewDetails from "./ListingNewDetails";
import ListingNewNiche from "./ListingNewNiche";
import ListingNewImages from "./ListingNewImages";

import "./listingnew.css";

type Ctx = {
  business: Business | undefined;
};

type Props = {
  onListingCreated?: () => void;
};

type Step = "details" | "niche" | "images";

export default function ListingNew({ onListingCreated }: Props) {
  const { business } = useOutletContext<Ctx>();

  const [step, setStep] = useState<Step>("details");
  const [draft, setDraft] = useState<CreateListingPayload | null>(null);
  const [niche, setNiche] = useState<{
    category: string;
    subcategory: string;
  } | null>(null);

  if (!business) return null;

  return (
    <div className="listingnew">
      {step === "details" && (
        <ListingNewDetails
          business={business}
          initial={draft ?? undefined}
          onNext={(payload) => {
            setDraft(payload);
            setStep("niche");
          }}
        />
      )}

      {step === "niche" && draft && (
        <ListingNewNiche
          business={business}
          onNext={(category, subcategory) => {
            setNiche({ category, subcategory });
            setStep("images");
          }}
          onBack={() => setStep("details")}
        />
      )}

      {step === "images" && draft && niche && (
        <ListingNewImages
          business={business}
          draft={draft}
          category={niche.category}
          subcategory={niche.subcategory}
          onCreated={() => onListingCreated?.()}
          onSkip={() => onListingCreated?.()}
        />
      )}
    </div>
  );
}