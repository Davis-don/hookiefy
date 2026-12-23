// src/features/listings/api/listingViews.ts

import { useAuthStore } from '../../../store/authStore'

const API_BASE = import.meta.env.VITE_API_URL


/**
 * Fire-and-forget: record that the current user opened this listing.
 *
 * The homefeed uses these records to push already-seen listings
 * below unseen ones. Never throws — tracking is best-effort and
 * must never block the UI.
 */
export async function recordListingView(listingId: string): Promise<void> {
  const access = useAuthStore.getState().access
  if (!access) return   // anonymous — nothing to track

  try {
    await fetch(`${API_BASE}/listings/${listingId}/view/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${access}`,
      },
    })
  } catch {
    // swallow — a failed view-track must not break the page
  }
}