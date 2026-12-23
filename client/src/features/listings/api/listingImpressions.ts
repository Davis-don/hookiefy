// src/features/listings/api/listingImpressions.ts

import { useAuthStore } from '../../../store/authStore'

const API_BASE = import.meta.env.VITE_API_URL

let pending: Set<string> = new Set()
let flushTimer: number | null = null

async function flush(): Promise<void> {
  flushTimer = null
  if (pending.size === 0) return

  const listing_ids = Array.from(pending)
  pending = new Set()

  const access = useAuthStore.getState().access
  if (!access) return

  try {
    await fetch(`${API_BASE}/listings/impressions/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${access}`,
      },
      body: JSON.stringify({ listing_ids }),
    })
  } catch {
    // swallow — best-effort tracking
  }
}

export function queueImpression(listingId: string): void {
  if (!listingId) return
  pending.add(listingId)
  if (flushTimer === null) {
    flushTimer = window.setTimeout(flush, 2000)
  }
}

export function flushImpressions(): void {
  if (flushTimer !== null) {
    window.clearTimeout(flushTimer)
    flushTimer = null
  }
  void flush()
}