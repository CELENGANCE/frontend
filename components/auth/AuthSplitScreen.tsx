"use client";

import React, { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { auth, getApiErrorMessage } from "@/services/api";

export type AuthMode = "sign-in" | "sign-up";

interface AuthSplitScreenProps {
  mode: AuthMode;
  adminLogin?: boolean;
}

function MailIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2.5" y="4.5" width="19" height="15" rx="3" />
      <path d="m4.5 7 7.5 5.5L19.5 7" />
    </svg>
  );
}

function LockIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="4" y="10.5" width="16" height="10" rx="2.75" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  );
}

function EyeIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.25 12s3.5-6.5 9.75-6.5S21.75 12 21.75 12s-3.5 6.5-9.75 6.5S2.25 12 2.25 12Z" />
      <circle cx="12" cy="12" r="2.75" />
    </svg>
  );
}

function EyeOffIcon({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.25 0 9.75 7 9.75 7a16.8 16.8 0 0 1-3.17 4.22" />
      <path d="M6.61 6.61A16.5 16.5 0 0 0 2.25 12s3.5 7 9.75 7a9.74 9.74 0 0 0 4.61-1.14" />
      <line x1="3" y1="3" x2="21" y2="21" />
    </svg>
  );
}

export default function AuthSplitScreen({
  mode,
  adminLogin = false,
}: AuthSplitScreenProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isSignIn = mode === "sign-in";

  const prefilledEmail = isSignIn ? (searchParams.get("email") ?? "") : "";
  const initialSuccess =
    isSignIn && searchParams.get("registered") === "1"
      ? "Akun berhasil dibuat. Silakan masuk dengan email dan password Anda."
      : "";

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState(initialSuccess);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      if (isSignIn) {
        const response = await auth.login(email.trim(), password);
        const user = response.data.data;
        const isAdmin = user.role === "admin";
        if (adminLogin !== isAdmin) {
          setError(
            adminLogin
              ? "Portal ini hanya tersedia untuk akun administrator."
              : "Akun administrator hanya dapat masuk melalui portal admin.",
          );
          return;
        }
        localStorage.setItem("celengance_token", response.data.token);
        localStorage.setItem("celengance_user", JSON.stringify(user));
        window.dispatchEvent(new Event("celengance-user-updated"));
        router.replace(
          isAdmin
            ? "/admin"
            : user.onboarding_completed
              ? "/dashboard"
              : "/onboarding",
        );
      } else {
        const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
        if (!fullName) {
          setError("Please enter your first and last name.");
          setLoading(false);
          return;
        }
        await auth.register(fullName, email.trim(), password);
        router.push(`/sign-in?registered=1&email=${encodeURIComponent(email.trim())}`);
      }
    } catch (requestError: unknown) {
      setError(getApiErrorMessage(requestError, "Tidak dapat terhubung ke backend."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen w-full grid-cols-1 bg-[#fcfdfc] lg:grid-cols-2">
      {/* Left Column — Form Area (50%) */}
      <section className="celengance-auth-canvas relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-6 py-12 sm:px-10">
        <div className="relative z-10 w-full max-w-[408px]">
          {/* Title & Subtitle */}
          <div className="text-center">
            {adminLogin && (
              <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#1b4332] px-3.5 py-1.5 text-[10px] font-bold tracking-[0.12em] text-white">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-3.5 w-3.5"
                  aria-hidden="true"
                >
                  <path d="M12 3 19 6v5.5c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                ADMINISTRATOR ACCESS
              </span>
            )}
            <h1 className="text-[32px] font-bold leading-tight tracking-[-0.03em] text-[#0b0f0c] sm:text-[36px]">
              {adminLogin
                ? "Admin Sign In"
                : isSignIn
                  ? "Welcome Back"
                  : "Create an Account"}
            </h1>
            <p className="mt-2 text-[13.5px] font-normal text-[#8a948e] sm:text-[14px]">
              {adminLogin
                ? "Sign in with your administrator account."
                : isSignIn
                  ? "Welcome Back, Please enter Your Details"
                  : "Enter your details below to create your account"}
            </p>
          </div>

          {/* Capsule Segmented Tab Toggle */}
          {adminLogin ? (
            <nav
              aria-label="Authentication portal"
              className="mt-7 grid grid-cols-2 items-center rounded-[14px] border border-[#e3eae5]/80 bg-[#edf2ee] p-1"
            >
              <span
                aria-current="page"
                className="flex h-[42px] items-center justify-center rounded-[10px] bg-white text-[14px] font-semibold text-[#1b4332] shadow-[0_1px_4px_rgba(16,24,20,0.07)]"
              >
                Admin Login
              </span>
              <Link
                href="/sign-in"
                className="flex h-[42px] items-center justify-center rounded-[10px] text-[14px] font-medium text-[#7e8a83] transition-all duration-200 hover:text-[#1b4332]"
              >
                User Login
              </Link>
            </nav>
          ) : (
            <nav
              aria-label="Authentication mode"
              className="mt-7 grid grid-cols-2 items-center rounded-[14px] border border-[#e3eae5]/80 bg-[#edf2ee] p-1"
            >
              <Link
                href="/sign-in"
                className={`flex h-[42px] items-center justify-center rounded-[10px] text-[14px] transition-all duration-200 ${
                  isSignIn
                    ? "bg-white font-semibold text-[#0b0f0c] shadow-[0_1px_4px_rgba(16,24,20,0.07)]"
                    : "font-medium text-[#7e8a83] hover:text-[#1b4332]"
                }`}
              >
                Sign In
              </Link>
              <Link
                href="/sign-up"
                className={`flex h-[42px] items-center justify-center rounded-[10px] text-[14px] transition-all duration-200 ${
                  !isSignIn
                    ? "bg-white font-semibold text-[#0b0f0c] shadow-[0_1px_4px_rgba(16,24,20,0.07)]"
                    : "font-medium text-[#7e8a83] hover:text-[#1b4332]"
                }`}
              >
                Sign Up
              </Link>
            </nav>
          )}

          {/* Feedback Alerts */}
          {error && (
            <div
              role="alert"
              className="mt-5 rounded-[12px] border border-[#ffc2d1] bg-[#ffe5ec]/80 px-4 py-3 text-[13px] font-medium text-[#9d174d]"
            >
              {error}
            </div>
          )}

          {successMessage && !error && (
            <div
              role="status"
              className="mt-5 rounded-[12px] border border-[#b7e4c7] bg-[#d8f3dc]/70 px-4 py-3 text-[13px] font-medium text-[#1b4332]"
            >
              {successMessage}
            </div>
          )}

          {/* Authentication Form */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {isSignIn ? (
              <>
                {/* Email Address Input with Mail Icon & Vertical Divider */}
                <div className="flex h-[54px] w-full items-center overflow-hidden rounded-[14px] border border-[#d6ddd8] bg-white transition-all focus-within:border-[#1b4332] focus-within:ring-2 focus-within:ring-[#d8f3dc]">
                  <span className="flex h-full items-center justify-center pl-4 pr-3.5 text-[#18221c]">
                    <MailIcon className="h-[19px] w-[19px]" />
                  </span>
                  <span className="h-7 w-[1px] shrink-0 bg-[#dfe6e1]" aria-hidden="true" />
                  <input
                    id="signin-email"
                    name="email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="h-full w-full flex-1 bg-transparent px-4 text-[14px] text-[#111814] placeholder:text-[#8f9993] focus:outline-none"
                  />
                </div>

                {/* Password Input with Lock Icon, Vertical Divider & Eye Toggle */}
                <div className="flex h-[54px] w-full items-center overflow-hidden rounded-[14px] border border-[#d6ddd8] bg-white transition-all focus-within:border-[#1b4332] focus-within:ring-2 focus-within:ring-[#d8f3dc]">
                  <span className="flex h-full items-center justify-center pl-4 pr-3.5 text-[#18221c]">
                    <LockIcon className="h-[19px] w-[19px]" />
                  </span>
                  <span className="h-7 w-[1px] shrink-0 bg-[#dfe6e1]" aria-hidden="true" />
                  <input
                    id="signin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="h-full w-full flex-1 bg-transparent px-4 text-[14px] text-[#111814] placeholder:text-[#8f9993] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="flex h-full items-center justify-center px-4 text-[#18221c] transition-colors hover:text-[#1b4332] focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-[19px] w-[19px]" />
                    ) : (
                      <EyeIcon className="h-[19px] w-[19px]" />
                    )}
                  </button>
                </div>

                {/* Primary CTA: Continue */}
                <div className="pt-1.5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-[54px] w-full items-center justify-center rounded-[14px] bg-[#1b4332] text-[15px] font-medium text-white shadow-[0_8px_20px_rgba(27,67,50,0.16)] transition-all duration-200 hover:bg-[#143326] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {loading
                      ? "Signing in..."
                      : adminLogin
                        ? "Sign in to Admin"
                        : "Continue"}
                  </button>
                </div>
              </>
            ) : (
              <>
                {/* First Name & Last Name — 2 Parallel Columns */}
                <div className="grid grid-cols-2 gap-3.5">
                  <input
                    id="signup-first-name"
                    name="firstName"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First Name"
                    className="h-[54px] w-full rounded-[14px] border border-[#d6ddd8] bg-white px-4 text-[14px] text-[#111814] placeholder:text-[#8f9993] transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                  />
                  <input
                    id="signup-last-name"
                    name="lastName"
                    type="text"
                    required
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last Name"
                    className="h-[54px] w-full rounded-[14px] border border-[#d6ddd8] bg-white px-4 text-[14px] text-[#111814] placeholder:text-[#8f9993] transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                  />
                </div>

                {/* Email — Full Width */}
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email"
                  className="h-[54px] w-full rounded-[14px] border border-[#d6ddd8] bg-white px-4 text-[14px] text-[#111814] placeholder:text-[#8f9993] transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                />

                {/* Password — Full Width with Show/Hide Eye Toggle */}
                <div className="flex h-[54px] w-full items-center overflow-hidden rounded-[14px] border border-[#d6ddd8] bg-white transition-all focus-within:border-[#1b4332] focus-within:ring-2 focus-within:ring-[#d8f3dc]">
                  <input
                    id="signup-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className="h-full w-full flex-1 bg-transparent pl-4 pr-2 text-[14px] text-[#111814] placeholder:text-[#8f9993] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="flex h-full items-center justify-center px-4 text-[#18221c] transition-colors hover:text-[#1b4332] focus:outline-none"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-[19px] w-[19px]" />
                    ) : (
                      <EyeIcon className="h-[19px] w-[19px]" />
                    )}
                  </button>
                </div>

                {/* Primary CTA: Create Account */}
                <div className="pt-1.5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex h-[54px] w-full items-center justify-center rounded-[14px] bg-[#1b4332] text-[15px] font-medium text-white shadow-[0_8px_20px_rgba(27,67,50,0.16)] transition-all duration-200 hover:bg-[#143326] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-65"
                  >
                    {loading ? "Creating Account..." : "Create Account"}
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      </section>

      {/* Right Column — Full-Height Golden Piggy Bank Visual (50%, hidden on mobile) */}
      <aside className="relative hidden min-h-screen w-full overflow-hidden bg-[#ecefee] lg:block">
        <Image
          src="/images/golden-piggy-bank.jpg"
          alt="Golden piggy bank with a hand inserting a coin"
          fill
          priority
          sizes="50vw"
          className="object-cover object-center"
        />
      </aside>
    </main>
  );
}
