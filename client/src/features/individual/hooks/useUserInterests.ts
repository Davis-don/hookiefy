// src/features/individual/hooks/useUserInterests.ts

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { toast } from 'sonner'

import {
  addUserInterests,
  fetchUserInterests,
  type AddInterestsPayload,
  type AddInterestsResponse,
  type UserInterest,
} from '../api/userInterests'


// ════════════════════════════════════════════════════════
// QUERY — read current interests
// ════════════════════════════════════════════════════════

export function useUserInterests() {
  return useQuery<UserInterest[]>({
    queryKey: ['user-interests'],
    queryFn: fetchUserInterests,
    staleTime: 30 * 1000,
    retry: 1,
  })
}


// ════════════════════════════════════════════════════════
// MUTATION — add one or more interests
// ════════════════════════════════════════════════════════

export function useAddUserInterests() {
  const qc = useQueryClient()

  return useMutation<AddInterestsResponse, Error, AddInterestsPayload>({
    mutationFn: (payload) => addUserInterests(payload),

    onSuccess: (data) => {
      // Prime the cache with the full list the server just returned
      qc.setQueryData(['user-interests'], data.interests)

      // Global toast — survives page navigation because <AppToaster />
      // is mounted once at the app root.
      if (data.added > 0 && data.already_existing.length > 0) {
        toast.success(data.message, {
          description: 'Your feed will refresh with the new picks.',
        })
      } else if (data.added > 0) {
        toast.success(data.message)
      } else if (data.already_existing.length > 0) {
        toast.info(data.message)
      } else {
        toast(data.message)
      }
    },

    onError: (err) => {
      // err.message comes from extractError() — real DRF field error
      toast.error('Could not save interests', {
        description: err.message,
      })
    },
  })
}