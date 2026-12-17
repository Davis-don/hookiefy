// src/pages/individual/DashboardHome.tsx

import { useNavigate } from "react-router-dom";

import Homefeedcard from "../../homefeed/components/homefeed/Homefeedcard";
import { useFeed } from "../../homefeed/hooks/useFeed";
import Spinner from "../../../components/Spinner/Spinner";
import "./DashboardHome.css";

function DashboardHome() {
  const navigate = useNavigate();

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
  } = useFeed({ page: 1, page_size: 20 });

  const handleCardClick = (item: { id: string }) => {
    navigate(`/listings/${item.id}`);
  };

  return (
    <div className="feed-viewport">
      {/* ── Centered, dedicated scrollable column ───────── */}
      <div className="feed-column">

        {/* ── Loading ─────────────────────────────────── */}
        {isLoading && (
          <div className="feed-state feed-state--loading">
            <Spinner />
          </div>
        )}

        {/* ── Error ───────────────────────────────────── */}
        {isError && (
          <div className="feed-state feed-state--error">
            <p>
              Could not load feed:{" "}
              {(error as Error)?.message ?? "Unknown error"}
            </p>
            <button type="button" onClick={() => refetch()}>
              Retry
            </button>
          </div>
        )}

        {/* ── Empty ───────────────────────────────────── */}
        {!isLoading && !isError && (data?.results.length ?? 0) === 0 && (
          <div className="feed-state feed-state--empty">
            No listings to show yet.
          </div>
        )}

        {/* ── Feed ────────────────────────────────────── */}
        {!isLoading && !isError && (data?.results.length ?? 0) > 0 && (
          <div className="feed-grid">
            {data!.results.map((item) => (
              <Homefeedcard
                key={item.id}
                item={item}
                onClick={handleCardClick}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default DashboardHome;