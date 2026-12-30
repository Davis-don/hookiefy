// src/layouts/BusinessLayout.tsx
import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router-dom";

import BusinessDashboardHeader from "../features/business/components/BusinessDashboardHeader";
import BusinessDashboardSidebar from "../features/business/components/BusinessDashboardSidebar";
import { useHideOnScroll } from "../hooks/useHideOnScroll";
import { useBusiness } from "../features/individual/hooks/useBusinesses";

import "../features/business/components/businessdashboard.css";

type Theme = "light" | "dark";

const STORAGE_KEY = "youpata-theme";

function readInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "dark" ? "dark" : "light";
}

function BusinessLayout() {
  const { businessId = "" } = useParams<{ businessId: string }>();
  const [theme, setTheme] = useState<Theme>(readInitialTheme);
  const barsHidden = useHideOnScroll();

  // Business is fetched once at the layout level — sidebar,
  // header, and every tab read from the same source.
  const { data: business } = useBusiness(businessId);

  // Persist the theme
  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  // Mirror the theme onto <body> so portal-rendered popups
  // (outside .bdash-shell in the DOM) inherit the dark palette.
  useEffect(() => {
    const body = document.body;
    body.classList.toggle("is-dark", theme === "dark");
    body.classList.toggle("is-light", theme === "light");
    return () => {
      body.classList.remove("is-dark", "is-light");
    };
  }, [theme]);

  const toggleTheme = () =>
    setTheme((t) => (t === "light" ? "dark" : "light"));

  return (
    <div
      className={
        "bdash-shell "
        + (theme === "dark" ? "is-dark" : "is-light")
        + (barsHidden ? " bars-hidden" : "")
      }
    >
      <BusinessDashboardSidebar
        businessId={businessId}
        businessName={business?.name}
        businessLogoUrl={business?.logo_url}
      />

      <div className="bdash-main">
        <BusinessDashboardHeader
          theme={theme}
          onToggleTheme={toggleTheme}
          businessId={businessId}
          businessName={business?.name}
          businessLogoUrl={business?.logo_url}
        />

        <main className="bdash-content">
          <Outlet context={{ business, businessId }} />
        </main>
      </div>
    </div>
  );
}

export default BusinessLayout;