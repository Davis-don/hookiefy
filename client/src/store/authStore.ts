// src/store/authStore.ts

import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type AuthState = {
  access: string | null
  refresh: string | null

  setTokens: (payload: { access: string; refresh: string }) => void
  clearTokens: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      access: null,
      refresh: null,

      setTokens: ({ access, refresh }) => set({ access, refresh }),

      clearTokens: () => set({ access: null, refresh: null }),
    }),
    {
      name: 'yp-auth', // localStorage key
    }
  )
)