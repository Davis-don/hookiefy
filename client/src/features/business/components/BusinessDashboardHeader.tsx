// src/components/business/BusinessDashboardHeader.tsx
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { FiSun, FiMoon, FiArrowLeft, FiPower } from "react-icons/fi";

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
  connections: "Connections",
};

function useAnchor(triggerRef: React.RefObject<HTMLElement | null>) {
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);

  const recalc = () => {
    const el = triggerRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos({
      top: r.bottom + 10,
      right: Math.max(8, window.innerWidth - r.right),
    });
  };

  useLayoutEffect(() => {
    recalc();
    window.addEventListener("resize", recalc);
    window.addEventListener("scroll", recalc, true);
    return () => {
      window.removeEventListener("resize", recalc);
      window.removeEventListener("scroll", recalc, true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { pos, recalc };
}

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
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);

  const { pos, recalc } = useAnchor(triggerRef);

  useEffect(() => {
    if (confirmOpen) {
      const t = window.setTimeout(() => confirmBtnRef.current?.focus(), 0);
      return () => window.clearTimeout(t);
    }
  }, [confirmOpen]);

  useEffect(() => {
    if (confirmOpen) recalc();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmOpen]);

  useEffect(() => {
    if (!confirmOpen) return;
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      const inWrap = wrapRef.current?.contains(target);
      const inPopup = document
        .getElementById("bdash-confirm-portal")
        ?.contains(target);
      if (!inWrap && !inPopup) setConfirmOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [confirmOpen]);

  useEffect(() => {
    if (!confirmOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmOpen]);

  useEffect(() => {
    setConfirmOpen(false);
  }, [location.pathname]);

  const base = `/account/business/${businessId}`;
  const sub = location.pathname.startsWith(base)
    ? location.pathname.slice(base.length).replace(/^\//, "").split("/")[0]
    : "";
  const title = TITLES[sub] ?? "Listings";

  const goToAllBusinesses = () =>
    navigate("/account/individual/businesses");

  const goToProfile = () => {
    setConfirmOpen(false);
    navigate(`${base}/profile`);
  };

  const doSignOut = () => {
    setConfirmOpen(false);
    clearTokens();
    navigate("/signin", { replace: true });
  };

  const logoText = (businessName ?? "B").charAt(0).toUpperCase();

  return (
    <header className="bdash-header">
      {/* ── Left: back arrow + title ─────────────────── */}
      <div className="bdash-header-left">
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
      </div>

      {/* ── Right: utilities + identity ──────────────── */}
      <div className="bdash-header-actions">
        {/* Utility cluster: theme + logout */}
        <div className="bdash-header-utility">
          <button
            type="button"
            className="bdash-icon-btn"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
            title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          >
            {theme === "light" ? <FiMoon size={20} /> : <FiSun size={20} />}
          </button>

          <div className="bdash-logout" ref={wrapRef}>
            <button
              type="button"
              ref={triggerRef}
              className="bdash-icon-btn bdash-logout-btn"
              onClick={() => setConfirmOpen((v) => !v)}
              aria-label="Log out"
              aria-haspopup="dialog"
              aria-expanded={confirmOpen}
              title="Log out"
            >
              <FiPower size={20} />
            </button>
          </div>
        </div>

        {/* Divider between utilities and identity */}
        <span className="bdash-header-divider" aria-hidden="true" />

        {/* Avatar — far right, identity slot */}
        <button
          type="button"
          className="bdash-header-brand bdash-header-avatar"
          onClick={goToProfile}
          aria-label="Business profile"
          title={
            businessName ? `${businessName} — profile` : "Business profile"
          }
        >
          {businessLogoUrl ? (
            <img src={businessLogoUrl} alt="" />
          ) : (
            <span>{logoText}</span>
          )}
        </button>
      </div>

      {confirmOpen &&
        pos &&
        createPortal(
          <div
            id="bdash-confirm-portal"
            className="bdash-logout-pop"
            role="dialog"
            aria-modal="false"
            aria-label="Confirm log out"
            style={{ top: pos.top, right: pos.right }}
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
          </div>,
          document.body,
        )}
    </header>
  );
}