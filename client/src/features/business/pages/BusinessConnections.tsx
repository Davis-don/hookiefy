// src/features/business/pages/BusinessConnections.tsx
import { useOutletContext } from "react-router-dom";
import { FiUsers } from "react-icons/fi";

import type { Business } from "../../individual/api/businesses";
import { useBusiness } from "../../individual/hooks/useBusinesses";

import "./businessconnections.css";

type Ctx = { business: Business | undefined };

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

export default function BusinessConnections() {
  const { business } = useOutletContext<Ctx>();

  // Pull a fresh enriched business (followers + followers_count)
  const { data: freshBusiness, isLoading } = useBusiness(business?.id);

  if (!business) return null;

  const followers = freshBusiness?.followers ?? business.followers ?? [];
  const followersCount =
    freshBusiness?.followers_count ??
    business.followers_count ??
    business.follows_count ??
    followers.length;

  return (
    <div className="bizconn">
      {/* ── Header ─────────────────────────────────────── */}
      <div className="bizconn__head">
        <div>
          <h2 className="bizconn__title">Connections</h2>
          <p className="bizconn__subtitle">
            {isLoading
              ? "Loading connections…"
              : `${followersCount} ${
                  followersCount === 1 ? "person follows" : "people follow"
                } ${business.name}.`}
          </p>
        </div>
      </div>

      {/* ── Loading skeleton ─────────────────────────── */}
      {isLoading && (
        <ul className="bizconn__grid" aria-busy="true">
          {Array.from({ length: 6 }).map((_, i) => (
            <li key={i} className="bizconn__card bizconn__card--skeleton">
              <div className="bizconn__skel bizconn__skel--avatar" />
              <div className="bizconn__skel-col">
                <div className="bizconn__skel bizconn__skel--name" />
                <div className="bizconn__skel bizconn__skel--email" />
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ── Empty ────────────────────────────────────── */}
      {!isLoading && followers.length === 0 && (
        <div className="bizconn__empty">
          <div className="bizconn__empty-icon" aria-hidden="true">
            <FiUsers size={28} />
          </div>
          <h3 className="bizconn__empty-title">No connections yet</h3>
          <p className="bizconn__empty-msg">
            When people follow <strong>{business.name}</strong>, they'll
            show up here.
          </p>
        </div>
      )}

      {/* ── List ─────────────────────────────────────── */}
      {!isLoading && followers.length > 0 && (
        <ul className="bizconn__grid">
          {followers.map((f) => (
            <li key={f.id} className="bizconn__card">
              <div className="bizconn__avatar" aria-hidden="true">
                {initials(f.username || f.email)}
              </div>

              <div className="bizconn__col">
                <span className="bizconn__name">
                  {f.username || "Unknown user"}
                </span>
                <span className="bizconn__email">{f.email}</span>
              </div>

              <span className="bizconn__since">
                {formatDate(f.created_at)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}