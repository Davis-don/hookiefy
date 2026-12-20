// src/components/business/BusinessDashboardHeader.tsx
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  FiSun,
  FiMoon,
  FiMenu,
  FiList,
  FiSettings,
  FiUser,
  FiPower,
  FiArrowLeft,
} from "react-icons/fi";

import { useAuthStore } from "../../../store/authStore";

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

  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  // Close popover on outside click
  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [menuOpen]);

  // Close popover on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Resolve the current tab from the URL
  const base = `/account/business/${businessId}`;
  const sub = location.pathname.startsWith(base)
    ? location.pathname.slice(base.length).replace(/^\//, "").split("/")[0]
    : "";
  const title = TITLES[sub] ?? "Listings";

  const handleSignOut = () => {
    setMenuOpen(false);
    clearTokens();
    navigate("/signin", { replace: true });
  };

  const logoText = (businessName ?? "B").charAt(0).toUpperCase();

  return (
    <header className="bdash-header">
      <h1 className="bdash-header-title">{title}</h1>

      <div className="bdash-header-actions">
        <button
          type="button"
          className="bdash-icon-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <FiMoon size={20} /> : <FiSun size={20} />}
        </button>

        {/* Mobile-only 3-lines menu */}
        <div className="bdash-menu" ref={menuRef}>
          <button
            type="button"
            className="bdash-icon-btn bdash-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Open menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="Menu"
          >
            <FiMenu size={20} />
          </button>

          {menuOpen && (
            <div className="bdash-menu-popover" role="menu">
              <NavLink
                to={base}
                end
                className="bdash-menu-item"
                onClick={() => setMenuOpen(false)}
                role="menuitem"
              >
                <span className="bdash-menu-icon">
                  <FiList size={18} />
                </span>
                Listings
              </NavLink>

              <NavLink
                to={`${base}/settings`}
                className="bdash-menu-item"
                onClick={() => setMenuOpen(false)}
                role="menuitem"
              >
                <span className="bdash-menu-icon">
                  <FiSettings size={18} />
                </span>
                Settings
              </NavLink>

              <NavLink
                to={`${base}/profile`}
                className="bdash-menu-item"
                onClick={() => setMenuOpen(false)}
                role="menuitem"
              >
                <span className="bdash-menu-icon">
                  <FiUser size={18} />
                </span>
                Profile
              </NavLink>

              <div className="bdash-menu-sep" />

              <button
                type="button"
                className="bdash-menu-item"
                onClick={() => {
                  setMenuOpen(false);
                  navigate("/account/individual/businesses");
                }}
                role="menuitem"
              >
                <span className="bdash-menu-icon">
                  <FiArrowLeft size={18} />
                </span>
                All businesses
              </button>

              <div className="bdash-menu-sep" />

              <button
                type="button"
                className="bdash-menu-item is-danger"
                onClick={handleSignOut}
                role="menuitem"
              >
                <span className="bdash-menu-icon">
                  <FiPower size={18} />
                </span>
                Sign Out
              </button>
            </div>
          )}
        </div>

        {/* Business logo (not user avatar) — desktop only */}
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