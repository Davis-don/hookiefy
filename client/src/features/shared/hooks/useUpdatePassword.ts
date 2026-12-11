// src/hooks/useUpdatePassword.ts

import { useMutation } from '@tanstack/react-query'

import {
  changePassword,
  type UpdatePasswordPayload,
  type UpdatePasswordResponse,
} from '../api/password'

export function useUpdatePassword() {
  return useMutation<UpdatePasswordResponse, unknown, UpdatePasswordPayload>({
    mutationFn: (payload) => changePassword(payload),
    // No cache invalidation — passwords aren't cached anywhere.
  })
}