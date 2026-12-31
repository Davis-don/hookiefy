// src/features/notifications/components/Notifications.tsx

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import {
  useClearNotifications,
  useDeleteNotification,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  type NotificationItem,
} from "../../notifications/hook/useNotifications";

import "./notifications.css";

const PAGE_SIZE = 20;

export default function Notifications() {
  const [filterUnread, setFilterUnread] = useState(false);

  const [pages, setPages] = useState<NotificationItem[]>([]);
  const [nextPage, setNextPage] = useState<number | null>(1);
  const [hasMore, setHasMore] = useState(true);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const { data, isLoading, isError, error, refetch, isFetching } =
    useNotifications({
      page: nextPage ?? 1,
      pageSize: PAGE_SIZE,
      unread: filterUnread,
    });

  const markRead = useMarkNotificationRead();
  const markAllRead = useMarkAllNotificationsRead();
  const deleteOne = useDeleteNotification();
  const clearAll = useClearNotifications();

  const unreadCount = data?.unread_count ?? 0;

  // Merge the freshly-fetched page into the accumulated list.
  // When nextPage === 1, replace (covers first load, filter reset,
  // and background refetches — so new notifications appear at the top).
  useEffect(() => {
    if (!data) return;

    setPages((prev) => {
      if (nextPage === 1) return data.results;

      const seen = new Set(prev.map((n) => n.id));
      const fresh = data.results.filter((n) => !seen.has(n.id));
      return [...prev, ...fresh];
    });

    setHasMore(Boolean(data.has_next));
  }, [data, nextPage]);

  // Reset the list when the filter toggles.
  useEffect(() => {
    setPages([]);
    setNextPage(1);
    setHasMore(true);
  }, [filterUnread]);

  // Intersection observer: load next page when sentinel visible.
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    if (!hasMore || isFetching) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry.isIntersecting && hasMore && !isFetching && data?.has_next) {
          setNextPage((p) => (p ?? 1) + 1);
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isFetching, data?.has_next]);

  const handleMarkRead = (n: NotificationItem) => {
    if (n.is_read) return;
    markRead.mutate(n.id, {
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not mark as read.",
        );
      },
    });
  };

  const handleMarkAllRead = () => {
    if (unreadCount === 0) return;
    markAllRead.mutate(
      {},
      {
        onSuccess: () => toast.success("All notifications marked as read."),
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not mark all as read.",
          );
        },
      },
    );
  };

  const handleDelete = (n: NotificationItem) => {
    deleteOne.mutate(n.id, {
      onSuccess: () => {
        toast.success("Notification deleted.");
        setPages((prev) => prev.filter((x) => x.id !== n.id));
      },
      onError: (err) => {
        toast.error(
          err instanceof Error ? err.message : "Could not delete.",
        );
      },
    });
  };

  const handleClearAll = () => {
    if (pages.length === 0) return;
    clearAll.mutate(
      { readOnly: true },
      {
        onSuccess: (count) => {
          toast.success(
            count > 0
              ? `Cleared ${count} read notification${count === 1 ? "" : "s"}.`
              : "Nothing to clear.",
          );
          setPages((prev) => prev.filter((n) => !n.is_read));
        },
        onError: (err) => {
          toast.error(
            err instanceof Error ? err.message : "Could not clear.",
          );
        },
      },
    );
  };

  const showInitialSkeleton = isLoading && pages.length === 0;
  const showEmpty = !isLoading && !isError && pages.length === 0;

  return (
    <div className="overall-notification-container">
      <header className="notifications__header">
        <div>
          <h1>Notifications</h1>
          {unreadCount > 0 && (
            <span className="notifications__badge">{unreadCount} unread</span>
          )}
        </div>

        <div className="notifications__controls">
          <label className="notifications__filter">
            <input
              type="checkbox"
              checked={filterUnread}
              onChange={(e) => setFilterUnread(e.target.checked)}
            />
            Unread only
          </label>

          <button
            type="button"
            className="notifications__btn"
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0 || markAllRead.isPending}
          >
            {markAllRead.isPending ? "Marking…" : "Mark all read"}
          </button>

          <button
            type="button"
            className="notifications__btn notifications__btn--ghost"
            onClick={handleClearAll}
            disabled={pages.length === 0 || clearAll.isPending}
          >
            {clearAll.isPending ? "Clearing…" : "Clear read"}
          </button>
        </div>
      </header>

      {showInitialSkeleton && (
        <ul className="notifications__list" aria-busy="true">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <li
              key={i}
              className="notifications__item notifications__item--skeleton"
            >
              <div className="notifications__skeleton notifications__skeleton--avatar" />
              <div className="notifications__skeleton notifications__skeleton--text" />
            </li>
          ))}
        </ul>
      )}

      {isError && pages.length === 0 && (
        <div className="notifications__state notifications__state--error">
          <p>
            Could not load notifications
            {error instanceof Error ? `: ${error.message}` : "."}
          </p>
          <button
            type="button"
            className="notifications__btn"
            onClick={() => refetch()}
          >
            Retry
          </button>
        </div>
      )}

      {showEmpty && (
        <div className="notifications__state">
          {filterUnread
            ? "No unread notifications."
            : "You have no notifications yet."}
        </div>
      )}

      {pages.length > 0 && (
        <>
          <ul className="notifications__list">
            {pages.map((n) => {
              const actor = n.actor_business;
              const receiving = n.receiving_business;

              return (
                <li
                  key={n.id}
                  className={
                    "notifications__item" +
                    (n.is_read ? "" : " notifications__item--unread")
                  }
                  onClick={() => handleMarkRead(n)}
                >
                  <div className="notifications__avatar">
                    {actor?.logo_url ? (
                      <img src={actor.logo_url} alt="" />
                    ) : (
                      <span aria-hidden>
                        {(actor?.name ?? "N").charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>

                  <div className="notifications__body">
                    <p className="notifications__message">{n.message}</p>
                    <p className="notifications__meta">
                      {receiving && (
                        <span className="notifications__receiver">
                          To: {receiving.name}
                        </span>
                      )}
                      {n.created_at && (
                        <span>
                          {receiving ? " · " : ""}
                          {new Date(n.created_at).toLocaleString()}
                        </span>
                      )}
                    </p>
                  </div>

                  {!n.is_read && (
                    <span
                      className="notifications__dot"
                      aria-label="Unread"
                    />
                  )}

                  <button
                    type="button"
                    className="notifications__delete"
                    aria-label="Delete notification"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(n);
                    }}
                    disabled={deleteOne.isPending}
                  >
                    ×
                  </button>
                </li>
              );
            })}
          </ul>

          <div ref={sentinelRef} className="notifications__sentinel" />

          {isFetching && pages.length > 0 && (
            <div className="notifications__more-loader">
              <span className="notifications__spinner" aria-hidden />
              Loading more…
            </div>
          )}

          {!hasMore && pages.length > 0 && (
            <div className="notifications__end">
              You're all caught up.
            </div>
          )}
        </>
      )}
    </div>
  );
}