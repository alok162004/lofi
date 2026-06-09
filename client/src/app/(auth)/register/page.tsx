"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, User, Briefcase, Percent, Phone, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters long"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  confirmPassword: z.string(),
  businessName: z.string().min(2, "Business name must be at least 2 characters long"),
  gstNumber: z.string().optional().refine((val) => {
    if (!val) return true;
    return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val.toUpperCase());
  }, "Enter a valid Indian GSTIN number (e.g. 27AABCA1234A1Z5)"),
  phone: z.string().min(7, "Enter a valid phone number"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { register: registerAccount, isRegistering } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = (data: RegisterFormValues) => {
    const { confirmPassword, ...rest } = data;
    registerAccount(rest);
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
            Start Your<br/>Business Hub.
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-lg text-white/70 max-w-sm"
          >
            Create an account in less than a minute. Consolidate operations, register dynamic tax ledgers, and manage business records.
          </motion.p>
        </div>

        <div className="z-10 text-white/40 text-xs">
          &copy; {new Date().getFullYear()} UniCord Tech (UCT). All rights reserved.
        </div>
      </div>

      {/* Right panel (60% width) — Register Form */}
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
            <h1 className="text-3xl font-bold tracking-tight text-[#0B0A16]">Create your account</h1>
            <p className="text-sm text-zinc-500">Start organizing your multi-tenant operations</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                    <User className="h-4 w-4" />
                  </span>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter Your Name"
                    className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                    disabled={isRegistering}
                    {...register("name")}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs font-medium text-red-500 mt-1">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="email">Email address <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                    <Mail className="h-4 w-4" />
                  </span>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@company.com"
                    className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                    disabled={isRegistering}
                    {...register("email")}
                  />
                </div>
                {errors.email && (
                  <p className="text-xs font-medium text-red-500 mt-1">{errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="password">Password <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-9 pr-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                    disabled={isRegistering}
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

              <div className="space-y-1">
                <Label htmlFor="confirmPassword">Confirm Password <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                    <Lock className="h-4 w-4" />
                  </span>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                    disabled={isRegistering}
                    {...register("confirmPassword")}
                  />
                </div>
                {errors.confirmPassword && (
                  <p className="text-xs font-medium text-red-500 mt-1">{errors.confirmPassword.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="businessName">Business Name <span className="text-red-500">*</span></Label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                  <Briefcase className="h-4 w-4" />
                </span>
                <Input
                  id="businessName"
                  type="text"
                  placeholder="Your Business Name"
                  className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                  disabled={isRegistering}
                  {...register("businessName")}
                />
              </div>
              {errors.businessName && (
                <p className="text-xs font-medium text-red-500 mt-1">{errors.businessName.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label htmlFor="gstNumber">GSTIN (Optional)</Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                    <Percent className="h-4 w-4" />
                  </span>
                  <Input
                    id="gstNumber"
                    type="text"
                    placeholder="29AAJCK5823M1ZX"
                    className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg uppercase"
                    disabled={isRegistering}
                    {...register("gstNumber")}
                  />
                </div>
                {errors.gstNumber && (
                  <p className="text-xs font-medium text-red-500 mt-1">{errors.gstNumber.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <Label htmlFor="phone">Phone <span className="text-red-500">*</span></Label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-400">
                    <Phone className="h-4 w-4" />
                  </span>
                  <Input
                    id="phone"
                    type="text"
                    placeholder="+91 84217 63509"
                    className="pl-9 h-10 border-zinc-200 focus:border-[#7C3AED] rounded-lg"
                    disabled={isRegistering}
                    {...register("phone")}
                  />
                </div>
                {errors.phone && (
                  <p className="text-xs font-medium text-red-500 mt-1">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-10 mt-2 bg-[#7C3AED] hover:bg-[#6D28D9] text-white font-medium rounded-lg transition-all duration-250 flex items-center justify-center gap-2 shadow-sm"
              disabled={isRegistering}
            >
              {isRegistering ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating Account...
                </>
              ) : (
                "Create Account"
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-zinc-500">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-[#7C3AED] hover:text-[#6D28D9] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
