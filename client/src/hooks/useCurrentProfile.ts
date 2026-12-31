// src/hooks/useCurrentProfile.ts

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  deleteProfileImage,
  fetchProfile,
  patchProfile,
  uploadProfileImage,
  type ProfileImageDeleteResponse,
  type ProfileImageUploadResponse,
  type ProfileInfo,
  type UpdateProfilePayload,
} from '../api/currentProfile'

const PROFILE_KEY = ['current-profile'] as const

// ════════════════════════════════════════════════════════
// Queries
// ════════════════════════════════════════════════════════

export function useCurrentProfile() {
  return useQuery<ProfileInfo>({
    queryKey: PROFILE_KEY,
    queryFn: fetchProfile,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  })
}

// ════════════════════════════════════════════════════════
// Mutations — profile fields
// ════════════════════════════════════════════════════════

export function useUpdateProfile() {
  const qc = useQueryClient()

  return useMutation<ProfileInfo, unknown, UpdateProfilePayload>({
    mutationFn: (payload) => patchProfile(payload),
    onSuccess: (profile) => {
      qc.setQueryData(PROFILE_KEY, profile)
    },
  })
}

// ════════════════════════════════════════════════════════
// Mutations — profile image
// ════════════════════════════════════════════════════════

export function useUploadProfileImage() {
  const qc = useQueryClient()

  return useMutation<ProfileImageUploadResponse, unknown, File>({
    mutationFn: (file) => uploadProfileImage(file),
    onSuccess: (data) => {
      qc.setQueryData(PROFILE_KEY, data.profile)
    },
  })
}

export function useDeleteProfileImage() {
  const qc = useQueryClient()

  return useMutation<ProfileImageDeleteResponse, unknown, void>({
    mutationFn: () => deleteProfileImage(),
    onSuccess: (data) => {
      qc.setQueryData(PROFILE_KEY, data.profile)
    },
  })
}