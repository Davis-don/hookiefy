// src/features/business/components/BusinessListings.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import { useHideOnScroll } from "../../../hooks/useHideOnScroll";
import type { Business } from "../../individual/api/businesses";
import ListingAll from "./ListingAll";
import ListingNew from "./ListingNew";

import "./businesstabs.css";

type Ctx = { business: Business | undefined };
type Tab = "all" | "new";

export default function BusinessListings() {
  const { business } = useOutletContext<Ctx>();
  const [tab, setTab] = useState<Tab>("all");
  const hidden = useHideOnScroll();

  if (!business) return null;

  return (
    <div className="biztabs">
      <nav
        className={`biztabs__nav${hidden ? " is-hidden" : ""}`}
        role="tablist"
        aria-label="Listings"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "all"}
          className={`biztabs__tab${tab === "all" ? " is-active" : ""}`}
          onClick={() => setTab("all")}
        >
          All listings
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "new"}
          className={`biztabs__tab${tab === "new" ? " is-active" : ""}`}
          onClick={() => setTab("new")}
        >
          New listing
        </button>
      </nav>

      <div className="biztabs__body" key={tab}>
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