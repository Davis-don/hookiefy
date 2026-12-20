// src/store/viewStore.ts

import { create } from "zustand";
import { persist } from "zustand/middleware";

type ViewState = {
  /** UUID of the listing currently being viewed. */
  listingId: string | null;
  /** UUID of the business currently being viewed. */
  businessId: string | null;

  /**
   * Set the listing id. Clears businessId — only one ID is
   * active at a time.
   */
  setListingId: (id: string | null) => void;

  /**
   * Set the business id. Clears listingId — only one ID is
   * active at a time.
   */
  setBusinessId: (id: string | null) => void;

  clear: () => void;
};

export const useViewStore = create<ViewState>()(
  persist(
    (set) => ({
      listingId: null,
      businessId: null,

      setListingId: (id) =>
        set({
          listingId: id,
          businessId: null,   // ← clear the other one
        }),

      setBusinessId: (id) =>
        set({
          businessId: id,
          listingId: null,    // ← clear the other one
        }),

      clear: () => set({ listingId: null, businessId: null }),
    }),
    {
      name: "yp-view", // localStorage key
    },
  ),
);