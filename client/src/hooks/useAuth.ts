"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  businessName: string;
  gstNumber?: string;
  phone?: string;
}

interface LoginPayload {
  email: string;
  password: string;
}

export function useAuth() {
  const router = useRouter();
  const supabase = createClient();

  const [isRegistering, setIsRegistering] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Register ─────────────────────────────────────────────────────────────
  const register = async (payload: RegisterPayload) => {
    setIsRegistering(true);
    setError(null);
    try {
      // 1. Create the Supabase Auth user
      const { data: authData, error: signUpError } = await supabase.auth.signUp(
        {
          email: payload.email,
          password: payload.password,
          options: {
            data: {
              full_name: payload.name,
            },
          },
        }
      );

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      const userId = authData.user?.id;
      if (!userId) {
        setError("Registration failed — no user ID returned.");
        return;
      }

      // 2. Create the Business + UserBusiness via our Express API
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/register`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            supabaseUserId: userId,
            name: payload.name,
            email: payload.email,
            businessName: payload.businessName,
            gstNumber: payload.gstNumber,
            phone: payload.phone,
          }),
        }
      );

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        setError(body.message ?? "Registration failed. Please try again.");
        return;
      }

      // 3. Redirect to dashboard
      router.push("/dashboard");
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      console.error("[useAuth.register]", err);
    } finally {
      setIsRegistering(false);
    }
  };

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = async (payload: LoginPayload) => {
    setIsLoggingIn(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: payload.email,
        password: payload.password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      console.error("[useAuth.login]", err);
    } finally {
      setIsLoggingIn(false);
    }
  };

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  return {
    register,
    isRegistering,
    login,
    isLoggingIn,
    logout,
    error,
  };
}
