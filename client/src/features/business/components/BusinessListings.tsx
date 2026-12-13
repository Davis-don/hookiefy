// src/features/business/pages/BusinessListings.tsx
import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import { useHideOnScroll } from "../../../hooks/useHideOnScroll";
import type { Business } from "../../individual/api/businesses";
import ListingAll from "./ListingAll";
import ListingNew from "./ListingNew";

import "./businesslistings.css";

type Ctx = { business: Business | undefined };
type Tab = "all" | "new";

export default function BusinessListings() {
  const { business } = useOutletContext<Ctx>();
  const [tab, setTab] = useState<Tab>("all");
  const hidden = useHideOnScroll();  // true when the user scrolled down

  if (!business) return null;

  return (
    <div className="bizlist">
      <nav
        className={`bizlist__tabs${hidden ? " is-hidden" : ""}`}
        role="tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "all"}
          className={`bizlist__tab${tab === "all" ? " is-active" : ""}`}
          onClick={() => setTab("all")}
        >
          All Listings
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "new"}
          className={`bizlist__tab${tab === "new" ? " is-active" : ""}`}
          onClick={() => setTab("new")}
        >
          New Listing
        </button>
      </nav>

      <div className="bizlist__body" key={tab}>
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