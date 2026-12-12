// src/pages/newbusiness/Businessesmenu.tsx
import { useState } from "react";
import Allbusinesses from "./Allbusinesses";
import NewBusiness from "../../features/individual/components/newbusiness/Newbusiness";
import "./businessesmenu.css";

type Tab = "all" | "new";

export default function Businessesmenu() {
  const [tab, setTab] = useState<Tab>("all");

  return (
    <div className="overall-menu-container">
      <header className="biz-menu-header">
        <nav className="biz-menu-tabs" aria-label="Businesses">
          <button
            type="button"
            className={`biz-menu-tab${tab === "all" ? " is-active" : ""}`}
            onClick={() => setTab("all")}
            aria-current={tab === "all" ? "page" : undefined}
          >
            All businesses
          </button>

          <button
            type="button"
            className={`biz-menu-tab biz-menu-tab--add${
              tab === "new" ? " is-active" : ""
            }`}
            onClick={() => setTab("new")}
            aria-current={tab === "new" ? "page" : undefined}
          >
            <span className="biz-menu-tab__icon" aria-hidden="true">
              +
            </span>
            Add business
          </button>
        </nav>
      </header>

      <div className="biz-menu-body" key={tab}>
        {tab === "all" ? <Allbusinesses /> : <NewBusiness />}
      </div>
    </div>
  );
}