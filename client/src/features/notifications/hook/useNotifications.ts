// src/features/notifications/hooks/useNotifications.ts

import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationOptions,
} from "@tanstack/react-query";

import {
  clearNotifications,
  deleteNotification,
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
  markNotificationUnread,
  type ListNotificationsParams,
  type NotificationItem,
  type NotificationsResponse,
  type UnreadCountResponse,
} from "../api/notifications";

export type {
  BusinessUnreadCount,
  ListNotificationsParams,
  NotificationBusiness,
  NotificationItem,
  NotificationsResponse,
  NotificationVerb,
  UnreadCountResponse,
} from "../api/notifications";

export const notificationKeys = {
  all: ["notifications"] as const,
  list: (params: ListNotificationsParams) =>
    [
      ...notificationKeys.all,
      "list",
      params.page ?? 1,
      params.pageSize ?? 20,
      params.unread ?? false,
      params.verb ?? "all",
      params.businessId ?? "all",
    ] as const,
  unreadCount: () =>
    [...notificationKeys.all, "unread-count"] as const,
};

// ── Queries ─────────────────────────────────────────────

export function useNotifications(params: ListNotificationsParams = {}) {
  return useQuery<NotificationsResponse>({
    queryKey: notificationKeys.list(params),
    queryFn: () => fetchNotifications(params),
    staleTime: 10_000,          // considered fresh for 10s
    refetchInterval: 20_000,    // poll every 20s while mounted
    refetchOnWindowFocus: true, // refetch when the tab regains focus
    refetchOnReconnect: true,   // refetch when the network comes back
    placeholderData: (previous) => previous,
  });
}

export function useUnreadNotificationCount() {
  return useQuery<UnreadCountResponse>({
    queryKey: notificationKeys.unreadCount(),
    queryFn: fetchUnreadCount,
    staleTime: 10_000,
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });
}

// ── Mutations ───────────────────────────────────────────

export function useMarkNotificationRead(
  options?: UseMutationOptions<NotificationItem, unknown, string>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationRead(id),
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: notificationKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}

export function useMarkNotificationUnread(
  options?: UseMutationOptions<NotificationItem, unknown, string>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => markNotificationUnread(id),
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: notificationKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}

export function useMarkAllNotificationsRead(
  options?: UseMutationOptions<number, unknown, { businessId?: string }>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ businessId }: { businessId?: string }) =>
      markAllNotificationsRead(businessId),
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: notificationKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}

export function useDeleteNotification(
  options?: UseMutationOptions<void, unknown, string>,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteNotification(id),
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: notificationKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}

export function useClearNotifications(
  options?: UseMutationOptions<
    number,
    unknown,
    { readOnly?: boolean; businessId?: string }
  >,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      readOnly = false,
      businessId,
    }: { readOnly?: boolean; businessId?: string }) =>
      clearNotifications({ readOnly, businessId }),
    ...options,
    onSuccess: (...args) => {
      qc.invalidateQueries({ queryKey: notificationKeys.all });
      options?.onSuccess?.(...args);
    },
  });
}