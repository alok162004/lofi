import { create } from "zustand";
import { createClient } from "@/utils/supabase/client";
import { useBusinessStore } from "@/store/businessStore";

export interface UserBusiness {
  id: string;
  supabaseUserId: string;
  businessId: string;
  role: "OWNER" | "ADMIN" | "STAFF" | "VIEWER";
  name: string;
  email: string;
  business: {
    id: string;
    name: string;
    gstNumber?: string;
    email: string;
    phone?: string;
    address?: string;
    state?: string;
    pincode?: string;
    logo?: string;
  };
}

interface AuthStore {
  isLoading: boolean;
  isAuthenticated: boolean;
  userBusiness: UserBusiness | null;
  /** Convenience shorthand — same as userBusiness?.business */
  business: UserBusiness["business"] | null;
  initialize: () => Promise<void>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isLoading: true,
  isAuthenticated: false,
  userBusiness: null,
  business: null,

  initialize: async () => {
    set({ isLoading: true });
    try {
      const supabase = createClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        set({ isLoading: false, isAuthenticated: false, userBusiness: null, business: null });
        return;
      }

      // Fetch the business profile from our API
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${session.access_token}`,
          },
        }
      );

      if (!res.ok) {
        set({ isLoading: false, isAuthenticated: false, userBusiness: null, business: null });
        return;
      }

      const body = await res.json();
      const ub = body.data as UserBusiness;

      // Sync to businessStore (persisted across refreshes)
      useBusinessStore.getState().setBusiness(ub.business);

      set({
        isLoading: false,
        isAuthenticated: true,
        userBusiness: ub,
        business: ub.business,
      });
    } catch (err) {
      console.error("[authStore.initialize]", err);
      set({ isLoading: false, isAuthenticated: false, userBusiness: null, business: null });
    }
  },

  logout: async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    // Clear both stores
    useBusinessStore.getState().clearBusiness();
    set({ isAuthenticated: false, userBusiness: null, business: null });
    if (typeof window !== "undefined") {
      window.location.href = "/login";
    }
  },
}));
