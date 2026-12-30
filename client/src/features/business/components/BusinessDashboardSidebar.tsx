// src/components/business/BusinessDashboardSidebar.tsx
import { type ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiHome,
  FiList,
  FiCreditCard,
  FiPower,
  FiArrowLeft,
} from "react-icons/fi";

import { useAuthStore } from "../../../store/authStore";

type NavItem = {
  label: string;
  to: string;
  icon: ReactNode;
  end?: boolean;
};

type Props = {
  businessId: string;
  businessName?: string;
  businessLogoUrl?: string | null;
};

const ICON = 24;

export default function BusinessDashboardSidebar({
  businessId,
  businessName,
  businessLogoUrl,
}: Props) {
  const navigate = useNavigate();
  const clearTokens = useAuthStore((s) => s.clearTokens);

  const base = `/account/business/${businessId}`;

  // Order: Home → Listings → Plans. The logo on the far right
  // doubles as the profile entry.
  const PRIMARY: NavItem[] = [
    {
      label: "Home",
      to: "/account/individual",
      icon: <FiHome size={ICON} />,
    },
    {
      label: "Listings",
      to: base,
      icon: <FiList size={ICON} />,
      end: true,
    },
    {
      label: "Plans",
      to: `${base}/plans`,
      icon: <FiCreditCard size={ICON} />,
    },
  ];

  const handleSignOut = () => {
    clearTokens();
    navigate("/signin", { replace: true });
  };

  // Business logo fallback — first letter of name
  const logoText = (businessName ?? "B").charAt(0).toUpperCase();

  return (
    <>
      {/* ════════ DESKTOP SIDEBAR ════════ */}
      <aside className="bdash-rail">
        {/* Business logo (clickable → Listings home) */}
        <button
          type="button"
          className="bdash-rail-brand"
          onClick={() => navigate(base)}
          aria-label="Business home"
        >
          {businessLogoUrl ? (
            <img src={businessLogoUrl} alt="" />
          ) : (
            <span>{logoText}</span>
          )}
        </button>

        {/* Small caption under the logo showing the business name */}
        {businessName && (
          <p className="bdash-rail-name" title={businessName}>
            {businessName}
          </p>
        )}

        {/* Primary navigation */}
        <nav className="bdash-rail-nav" aria-label="Business navigation">
          {PRIMARY.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `bdash-rail-link${isActive ? " is-active" : ""}`
              }
            >
              <span className="bdash-rail-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="bdash-rail-label">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Footer — back to all businesses + sign out */}
        <nav className="bdash-rail-nav bdash-rail-account" aria-label="Account">
          <div className="bdash-rail-heading">Account</div>

          <button
            type="button"
            className="bdash-rail-link bdash-rail-link--account"
            onClick={() => navigate("/account/individual/businesses")}
          >
            <span className="bdash-rail-icon" aria-hidden="true">
              <FiArrowLeft size={20} />
            </span>
            <span className="bdash-rail-label">All businesses</span>
          </button>

          <div className="bdash-rail-sep" />

          <button
            type="button"
            className="bdash-rail-link bdash-rail-link--account is-danger"
            onClick={handleSignOut}
          >
            <span className="bdash-rail-icon" aria-hidden="true">
              <FiPower size={20} />
            </span>
            <span className="bdash-rail-label">Sign Out</span>
          </button>
        </nav>
      </aside>

      {/* ════════ MOBILE BOTTOM BAR ════════ */}
      <nav className="bdash-bottom-bar" aria-label="Business navigation">
        {PRIMARY.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `bdash-bottom-link${isActive ? " is-active" : ""}`
            }
            aria-label={item.label}
            title={item.label}
          >
            <span aria-hidden="true">{item.icon}</span>
          </NavLink>
        ))}

        {/* Business logo — far right → profile */}
        <button
          type="button"
          className="bdash-bottom-brand"
          onClick={() => navigate(`${base}/profile`)}
          aria-label="Business profile"
          title={businessName ? `${businessName} — profile` : "Business profile"}
        >
          {businessLogoUrl ? (
            <img src={businessLogoUrl} alt="" />
          ) : (
            <span>{logoText}</span>
          )}
        </button>
      </nav>
    </>
  );
}