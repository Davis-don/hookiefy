// src/features/business/components/DiscoverBusinessModal.tsx
import { useEffect } from "react";
import { FiX } from "react-icons/fi";

import type { SuggestionMatch } from "../hooks/useConnections";

import "./discoverbusinessmodal.css";

type Props = {
  biz: SuggestionMatch | null;
  loading?: boolean;
  onClose: () => void;
};

export default function DiscoverBusinessModal({
  biz,
  loading = false,
  onClose,
}: Props) {
  useEffect(() => {
    if (!biz && !loading) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [biz, loading, onClose]);

  if (!biz && !loading) return null;

  const contactRows = biz
    ? [
        { label: "Location", value: biz.location?.trim() },
        { label: "Address", value: biz.address?.trim() },
        { label: "Phone", value: biz.phone_number?.trim() },
        { label: "Email", value: biz.email?.trim() },
        { label: "Website", value: biz.website?.trim() },
      ].filter((row): row is { label: string; value: string } =>
        Boolean(row.value),
      )
    : [];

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
        aria-label={loading ? "Loading business details" : `${biz!.name} details`}
        aria-busy={loading}
      >
        <button
          type="button"
          className="discover-business-modal__close"
          onClick={onClose}
          aria-label="Close details"
        >
          <FiX size={24} />
        </button>

        {loading || !biz ? (
          <ModalSkeleton />
        ) : (
          <>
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
                <h2 className="discover-business-modal__name">
                  {biz.name}
                </h2>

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

              {contactRows.length > 0 && (
                <section className="discover-business-modal__section">
                  <h3 className="discover-business-modal__section-title">
                    Contact &amp; location
                  </h3>

                  <ul className="discover-business-modal__info-list">
                    {contactRows.map(({ label, value }) => (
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
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------
   Skeleton — mirrors the real layout
   ------------------------------------------------------------ */
function ModalSkeleton() {
  return (
    <>
      <header className="discover-business-modal__header">
        <div className="discover-business-modal__skeleton discover-business-modal__skeleton--avatar" />

        <div className="discover-business-modal__heading">
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--title" />
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--subtitle" />
          <div className="discover-business-modal__stats">
            <div className="discover-business-modal__skeleton discover-business-modal__skeleton--stat" />
            <div className="discover-business-modal__skeleton discover-business-modal__skeleton--stat" />
            <div className="discover-business-modal__skeleton discover-business-modal__skeleton--badge" />
          </div>
        </div>
      </header>

      <div className="discover-business-modal__body">
        <section className="discover-business-modal__section">
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--section-title" />
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--line" />
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--line" />
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--line discover-business-modal__skeleton--line-short" />
        </section>

        <section className="discover-business-modal__section">
          <div className="discover-business-modal__skeleton discover-business-modal__skeleton--section-title" />

          <ul className="discover-business-modal__info-list">
            {Array.from({ length: 5 }).map((_, i) => (
              <li
                key={i}
                className="discover-business-modal__info-row"
              >
                <div className="discover-business-modal__skeleton discover-business-modal__skeleton--label" />
                <div className="discover-business-modal__skeleton discover-business-modal__skeleton--value" />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}