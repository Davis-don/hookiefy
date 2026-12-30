// src/components/business/BusinessDashboardHeader.tsx
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiSun, FiMoon, FiPower, FiArrowLeft } from "react-icons/fi";

import { useAuthStore } from "../../../store/authStore";

import "./businessdashboardheader.css";

type Theme = "light" | "dark";

type Props = {
  theme: Theme;
  onToggleTheme: () => void;
  businessId: string;
  businessName?: string;
  businessLogoUrl?: string | null;
};

const TITLES: Record<string, string> = {
  "": "Listings",
  settings: "Settings",
  profile: "Profile",
  plans: "Plans",
};

export default function BusinessDashboardHeader({
  theme,
  onToggleTheme,
  businessId,
  businessName,
  businessLogoUrl,
}: Props) {
  const location = useLocation();
  const navigate = useNavigate();
  const clearTokens = useAuthStore((s) => s.clearTokens);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);

  // Focus the "Log out" button when the popover opens
  useEffect(() => {
    if (confirmOpen) {
      const t = window.setTimeout(() => confirmBtnRef.current?.focus(), 0);
      return () => window.clearTimeout(t);
    }
  }, [confirmOpen]);

  // Close on outside click
  useEffect(() => {
    if (!confirmOpen) return;
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setConfirmOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [confirmOpen]);

  // Close on Escape
  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmOpen]);

  // Close on route change
  useEffect(() => {
    setConfirmOpen(false);
  }, [location.pathname]);

  // Resolve the current tab from the URL
  const base = `/account/business/${businessId}`;
  const sub = location.pathname.startsWith(base)
    ? location.pathname.slice(base.length).replace(/^\//, "").split("/")[0]
    : "";
  const title = TITLES[sub] ?? "Listings";

  const doSignOut = () => {
    setConfirmOpen(false);
    clearTokens();
    navigate("/signin", { replace: true });
  };

  const goToAllBusinesses = () =>
    navigate("/account/individual/businesses");

  const logoText = (businessName ?? "B").charAt(0).toUpperCase();

  return (
    <header className="bdash-header">
      {/* Back arrow — far left, before the title */}
      <button
        type="button"
        className="bdash-allbiz-btn"
        onClick={goToAllBusinesses}
        aria-label="All businesses"
        title="All businesses"
      >
        <FiArrowLeft size={18} aria-hidden="true" />
        <span>All businesses</span>
      </button>

      <h1 className="bdash-header-title">{title}</h1>

      <div className="bdash-header-actions">
        {/* Theme toggle */}
        <button
          type="button"
          className="bdash-icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>

        {/* Logout icon + confirmation popover */}
        <div className="bdash-logout" ref={wrapRef}>
          <button
            type="button"
            className="bdash-icon-btn bdash-logout-btn"
            onClick={() => setConfirmOpen((v) => !v)}
            aria-label="Log out"
            aria-haspopup="dialog"
            aria-expanded={confirmOpen}
            title="Log out"
          >
            <FiPower size={20} />
          </button>

          {confirmOpen && (
            <div
              className="bdash-logout-pop"
              role="dialog"
              aria-modal="false"
              aria-label="Confirm log out"
            >
              <p className="bdash-logout-msg">
                Are you sure you want to log out?
              </p>
              <div className="bdash-logout-actions">
                <button
                  type="button"
                  className="bdash-logout-cancel"
                  onClick={() => setConfirmOpen(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  ref={confirmBtnRef}
                  className="bdash-logout-confirm"
                  onClick={doSignOut}
                >
                  Log out
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Business logo (far right) */}
        <button
          type="button"
          className="bdash-header-brand"
          onClick={() => navigate(base)}
          aria-label={`${businessName ?? "Business"} home`}
          title={businessName ?? "Business"}
        >
          {businessLogoUrl ? (
            <img src={businessLogoUrl} alt="" />
          ) : (
            <span>{logoText}</span>
          )}
        </button>
      </div>
    </header>
  );
}