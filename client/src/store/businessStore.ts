import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface BusinessProfile {
  id: string;
  name: string;
  gstNumber?: string;
  email: string;
  phone?: string;
  address?: string;
  state?: string;
  pincode?: string;
  logo?: string;
}

interface BusinessStore {
  /** The active business for this session */
  business: BusinessProfile | null;
  /** Whether we're in the middle of switching/fetching a business */
  isLoading: boolean;
  /** Set the active business (called by authStore after /auth/me) */
  setBusiness: (business: BusinessProfile | null) => void;
  /** Clear business state on logout */
  clearBusiness: () => void;
  /** Update a subset of business fields (e.g., after settings save) */
  updateBusiness: (patch: Partial<BusinessProfile>) => void;
}

export const useBusinessStore = create<BusinessStore>()(
  persist(
    (set, get) => ({
      business: null,
      isLoading: false,

      setBusiness: (business) => set({ business }),

      clearBusiness: () => set({ business: null }),

      updateBusiness: (patch) => {
        const current = get().business;
        if (!current) return;
        set({ business: { ...current, ...patch } });
      },
    }),
    {
      name: "neb-business-store",
      // Only persist the business object; isLoading is transient
      partialize: (state) => ({ business: state.business }),
    }
  )
);
