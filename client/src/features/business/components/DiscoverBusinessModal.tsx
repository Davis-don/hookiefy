// src/features/business/components/DiscoverBusinessModal.tsx
import { useEffect } from "react";
import { FiX } from "react-icons/fi";

import type { SuggestionMatch } from "../hooks/useConnections";

import "./discoverbusinessmodal.css";

type Props = {
  biz: SuggestionMatch | null;
  onClose: () => void;
};

export default function DiscoverBusinessModal({ biz, onClose }: Props) {
  useEffect(() => {
    if (!biz) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [biz, onClose]);

  if (!biz) return null;

  const contact: Array<{ label: string; value: string }> = [
    { label: "Location", value: biz.location?.trim() || "—" },
    { label: "Address", value: biz.address?.trim() || "—" },
    { label: "Phone", value: biz.phone_number?.trim() || "—" },
    { label: "Email", value: biz.email?.trim() || "—" },
    { label: "Website", value: biz.website?.trim() || "—" },
  ];

  return (
    <div
      className="discover-business-modal__overlay"
      onClick={onClose}
    >
      <div
        className="discover-business-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={`${biz.name} details`}
      >
        <button
          type="button"
          className="discover-business-modal__close"
          onClick={onClose}
          aria-label="Close details"
        >
          <FiX size={24} />
        </button>

        {/* Profile-style header */}
        <header className="discover-business-modal__header">
          <div className="discover-business-modal__avatar">
            {biz.logo_url ? (
              <img src={biz.logo_url} alt="" />
            ) : (
              <span aria-hidden>
                {biz.name.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="discover-business-modal__heading">
            <h2 className="discover-business-modal__name">{biz.name}</h2>

            {biz.category_name && (
              <p className="discover-business-modal__category">
                {biz.category_name}
              </p>
            )}

            <div className="discover-business-modal__stats">
              <span className="discover-business-modal__stat">
                <strong>{biz.follows_count}</strong> Followers
              </span>
              <span className="discover-business-modal__stat">
                <strong>{biz.likes_count}</strong> Likes
              </span>
              <span className="discover-business-modal__stat">
                <span
                  className={
                    "discover-business-modal__badge" +
                    (biz.status === "active"
                      ? " discover-business-modal__badge--active"
                      : "")
                  }
                >
                  {biz.status_display}
                </span>
              </span>
            </div>
          </div>
        </header>

        {/* Body */}
        <div className="discover-business-modal__body">
          <section className="discover-business-modal__section">
            <h3 className="discover-business-modal__section-title">
              About
            </h3>

            <p className="discover-business-modal__desc">
              {biz.description?.trim() ||
                "This business has not added a description yet."}
            </p>
          </section>

          <section className="discover-business-modal__section">
            <h3 className="discover-business-modal__section-title">
              Contact &amp; location
            </h3>

            <ul className="discover-business-modal__info-list">
              {contact.map(({ label, value }) => (
                <li
                  key={label}
                  className="discover-business-modal__info-row"
                >
                  <span className="discover-business-modal__info-label">
                    {label}
                  </span>
                  <span className="discover-business-modal__info-value">
                    {value}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}