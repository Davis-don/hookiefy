// src/hooks/useCurrentUser.ts
//
// Handles ONLY the auth_user (Accounts) table.
// Profile hooks live in src/hooks/useCurrentProfile.ts — separate file.

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  fetchUser,
  patchUser,
  type UpdateUserPayload,
  type UserInfo,
} from '../api/currentUser'

// Shared cache key
const USER_KEY = ['current-user'] as const

// ════════════════════════════════════════════════════════
// Query
// ════════════════════════════════════════════════════════

export function useCurrentUser() {
  return useQuery<UserInfo>({
    queryKey: USER_KEY,
    queryFn: fetchUser,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

// ════════════════════════════════════════════════════════
// Mutation
// ════════════════════════════════════════════════════════

export function useUpdateUser() {
  const qc = useQueryClient()

  return useMutation<UserInfo, unknown, UpdateUserPayload>({
    mutationFn: (payload) => patchUser(payload),
    onSuccess: (user) => {
      qc.setQueryData(USER_KEY, user)
    },
  })
}