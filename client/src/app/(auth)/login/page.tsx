"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoggingIn, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = (data: LoginFormValues) => {
    login(data);
  };

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row bg-white">
      {/* Left panel (40% width on desktop) — Brand Panel */}
      <div className="relative hidden w-full md:flex md:w-[40%] flex-col justify-between bg-[#0B0A16] p-10 overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] rounded-full bg-[#7C3AED] opacity-25 blur-[120px] pointer-events-none animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#7C3AED]/10 opacity-20 blur-[100px] pointer-events-none" />

        <div className="z-10">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-3xl font-extrabold tracking-wider text-white">
              Neb<span className="text-[#7C3AED]">.ai</span>
            </span>
          </Link>
        </div>

        <div className="z-10 my-auto flex flex-col gap-4">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl font-bold tracking-tight text-white leading-tight"
          >
            Welcome Back<span className="text-[#7C3AED]">.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-white/70 max-w-sm"
          >
            Log in to manage your business operations - invoices, inventory, parties, and reports all in one place.
          </motion.p>
        </div>

        <div className="z-10 text-white/40 text-xs">
          &copy; {new Date().getFullYear()} UniCord Tech (UCT). All rights reserved.
        </div>
      </div>

      {/* Right panel (60% width) — Login Form */}
      <div className="flex w-full md:w-[60%] flex-col justify-center px-6 py-12 lg:px-24 xl:px-32 bg-white overflow-y-auto">
        {/* Mobile Header Bar */}
        <div className="flex items-center justify-between md:hidden mb-8">
          <span className="text-2xl font-extrabold tracking-wider text-[#0B0A16]">
            Neb<span className="text-[#7C3AED]">.ai</span>
          </span>
          <span className="text-xs text-zinc-500">Business. Simplified.</span>
        </div>

        <div className="mx-auto w-full max-w-md">
          <div className="flex flex-col gap-2 mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-[#0B0A16]">Sign in to your account</h1>
            <p className="text-sm text-zinc-500">Welcome back! Please enter your details.</p>
          </div>

          {/* Server / auth error */}
          {error && (
            <div className="mb-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-[#0B0A16]">Email address <span className="text-red-500">*</span></Label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                  <Mail className="h-4 w-4" />
                </span>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                  disabled={isLoggingIn}
                  {...register("email")}
                />
              </div>
              {errors.email && (
                <p className="text-xs font-medium text-red-500 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="password" className="text-[#0B0A16]">Password <span className="text-red-500">*</span></Label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                  <Lock className="h-4 w-4" />
                </span>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="pl-9 pr-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                  disabled={isLoggingIn}
                  {...register("password")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-400 focus:outline-none"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="text-xs font-medium text-red-500 mt-1">{errors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              className="w-full h-10 mt-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-medium rounded-lg transition-all duration-250 flex items-center justify-center gap-2 shadow-sm"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-semibold text-[#7C3AED] hover:text-[#6D28D9] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

