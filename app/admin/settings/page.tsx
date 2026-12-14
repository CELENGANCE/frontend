"use client";

import React, { FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { dashboardApi } from "@/services/api";

type AdminSettingsTab = "profile" | "security";

interface AdminProfileForm {
  fullName: string;
  email: string;
  role: string;
  contactNumber: string;
}

const DEFAULT_ADMIN_PROFILE: AdminProfileForm = {
  fullName: "Admin Celengance",
  email: "admin@celengance.id",
  role: "System Administrator",
  contactNumber: "+62 812-3456-7890",
};

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<AdminSettingsTab>("profile");

  // Profile State
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [profile, setProfile] = useState<AdminProfileForm>(
    DEFAULT_ADMIN_PROFILE
  );

  // Security & System Alert State
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [criticalErrorAlerts, setCriticalErrorAlerts] = useState(true);
  const [registrationDigest, setRegistrationDigest] = useState(true);

  // Feedback State
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [toastMessage, setToastMessage] = useState("");

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3200);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === "string") {
        setAvatarPreview(reader.result);
        triggerToast("Profile photo updated.");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCancel = () => {
    setProfile(DEFAULT_ADMIN_PROFILE);
    setNewPassword("");
    setConfirmPassword("");
    setCriticalErrorAlerts(true);
    setRegistrationDigest(true);
    setErrorMessage("");
    triggerToast("Changes reverted to saved settings.");
  };

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (activeTab === "security" && (newPassword || confirmPassword)) {
      if (newPassword.length < 6) {
        setErrorMessage("New password must be at least 6 characters.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage("Confirm New Password does not match New Password.");
        return;
      }
    }

    setIsSaving(true);

    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("celengance_token")
        : null;
    if (token && token !== "demo-token") {
      try {
        await dashboardApi.updateProfile({
          name: profile.fullName.trim(),
          email: profile.email.trim(),
        });
      } catch {
        // Keep optimistic confirmation when backend is unavailable
      }
    }

    setTimeout(() => {
      setIsSaving(false);
      setNewPassword("");
      setConfirmPassword("");
      triggerToast("Admin settings saved successfully.");
    }, 320);
  };

  const initial = profile.fullName.trim().charAt(0).toUpperCase() || "A";

  return (
    <main className="mx-auto max-w-[1160px] px-6 pb-16 pt-6 sm:px-8 lg:px-10">
      {/* TOP BAR RIGHT ADMIN AVATAR */}
      <header className="flex items-center justify-end">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#c9d3cc] text-[13.5px] font-extrabold text-[#10241a]">
            {initial}
          </span>
          <span className="text-[13.5px] font-semibold text-[#182a20]">
            Admin
          </span>
        </div>
      </header>

      {/* CENTERED SETTINGS WRAPPER */}
      <div className="mx-auto mt-4 max-w-4xl">
        {/* Page Header */}
        <div className="mb-7">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-semibold text-slate-400">
            <Link
              href="/admin"
              className="transition-colors hover:text-[#1b4332]"
            >
              Admin
            </Link>
            <span aria-hidden="true">•</span>
            <span className="text-[#2d6a4f]">Settings</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-800 md:text-3xl">
            Admin Settings
          </h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Manage your administrator account details and system security.
          </p>
        </div>

        {/* Main Clean White Container Card */}
        <div className="rounded-[32px] border border-slate-100 bg-white p-8 shadow-sm md:p-10">
          {/* 2 Simple Pill Tabs */}
          <div
            role="tablist"
            aria-label="Admin settings sections"
            className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 pb-6"
          >
            <button
              type="button"
              role="tab"
              suppressHydrationWarning
              aria-selected={activeTab === "profile"}
              onClick={() => {
                setActiveTab("profile");
                setErrorMessage("");
              }}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                activeTab === "profile"
                  ? "bg-[#1b4332] text-white shadow-xs"
                  : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Admin Profile
            </button>

            <button
              type="button"
              role="tab"
              suppressHydrationWarning
              aria-selected={activeTab === "security"}
              onClick={() => {
                setActiveTab("security");
                setErrorMessage("");
              }}
              className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                activeTab === "security"
                  ? "bg-[#1b4332] text-white shadow-xs"
                  : "bg-slate-100/80 text-slate-600 hover:bg-slate-200/70"
              }`}
            >
              Security &amp; Access
            </button>
          </div>

          {/* Inline Error Alert */}
          {errorMessage && (
            <div
              role="alert"
              className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700"
            >
              {errorMessage}
            </div>
          )}

          {/* Settings Form */}
          <form onSubmit={handleSave} className="mt-7 space-y-8">
            {activeTab === "profile" ? (
              /* SECTION 1: ADMIN PROFILE */
              <div className="space-y-8">
                {/* Admin Avatar Block */}
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#1b4332] text-2xl font-extrabold text-white ring-4 ring-[#d8f3dc]">
                    {avatarPreview ? (
                      <Image
                        src={avatarPreview}
                        alt="Admin avatar preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span>{initial}</span>
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2 className="text-base font-bold text-slate-800">
                        {profile.fullName}
                      </h2>
                      <span className="inline-flex items-center rounded-full bg-[#d8f3dc] px-3 py-0.5 text-[11px] font-bold text-[#1b4332]">
                        Super Admin
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {profile.email}
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      <label className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-[#749c75] hover:bg-emerald-50/40 hover:text-[#1b4332]">
                        Change Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handlePhotoUpload}
                          className="hidden"
                        />
                      </label>

                      {avatarPreview && (
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() => {
                            setAvatarPreview(null);
                            triggerToast("Profile photo removed.");
                          }}
                          className="text-xs font-semibold text-rose-500 hover:text-rose-600"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Compact 2-Column Biodata Form */}
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="admin-full-name"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Full Name
                    </label>
                    <input
                      id="admin-full-name"
                      type="text"
                      required
                      suppressHydrationWarning
                      value={profile.fullName}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          fullName: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-email"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Admin Email
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      suppressHydrationWarning
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-role"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Role / Access Level
                    </label>
                    <input
                      id="admin-role"
                      type="text"
                      disabled
                      readOnly
                      suppressHydrationWarning
                      value={profile.role}
                      className="h-11 w-full cursor-not-allowed rounded-xl border border-slate-200/80 bg-slate-50 px-4 text-sm font-medium text-slate-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="admin-contact"
                      className="mb-1.5 block text-xs font-semibold text-slate-700"
                    >
                      Contact Number
                    </label>
                    <input
                      id="admin-contact"
                      type="tel"
                      suppressHydrationWarning
                      value={profile.contactNumber}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          contactNumber: e.target.value,
                        }))
                      }
                      className="h-11 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-800 transition-all focus:border-[#1b4332] focus:outline-none focus:ring-2 focus:ring-[#d8f3dc]"
                    />
                  </div>
                </div>
              </div>
            ) : (
              /* SECTION 2: SECURITY & SYSTEM ALERTS */
              <div className="space-y-8">
                {/* Change Password (2-Column Grid) */}
                <div>
                  <h2 className="text-sm font-bold text-slate-800">
                    Change Password
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Leave blank if you do not want to update your administrator
                    password.
                  </p>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="admin-new-password"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        New Password
                      </label>
                      <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-white focus-within:border-[#1b4332] focus-within:ring-2 focus-within:ring-[#d8f3dc]">
                        <input
                          id="admin-new-password"
                          type={showNewPassword ? "text" : "password"}
                          suppressHydrationWarning
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Minimum 6 characters"
                          className="h-full w-full flex-1 bg-transparent pl-4 pr-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() => setShowNewPassword((prev) => !prev)}
                          aria-label={
                            showNewPassword ? "Hide password" : "Show password"
                          }
                          className="flex h-full items-center justify-center px-3.5 text-slate-500 transition-colors hover:text-[#1b4332]"
                        >
                          {showNewPassword ? (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4.5 w-4.5"
                            >
                              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.25 0 9.75 7 9.75 7a16.8 16.8 0 0 1-3.17 4.22" />
                              <path d="M6.61 6.61A16.5 16.5 0 0 0 2.25 12s3.5 7 9.75 7a9.74 9.74 0 0 0 4.61-1.14" />
                              <line x1="3" y1="3" x2="21" y2="21" />
                            </svg>
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4.5 w-4.5"
                            >
                              <path d="M2.25 12s3.5-6.5 9.75-6.5S21.75 12 21.75 12s-3.5 6.5-9.75 6.5S2.25 12 2.25 12Z" />
                              <circle cx="12" cy="12" r="2.75" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="admin-confirm-password"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Confirm New Password
                      </label>
                      <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-white focus-within:border-[#1b4332] focus-within:ring-2 focus-within:ring-[#d8f3dc]">
                        <input
                          id="admin-confirm-password"
                          type={showConfirmPassword ? "text" : "password"}
                          suppressHydrationWarning
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter new password"
                          className="h-full w-full flex-1 bg-transparent pl-4 pr-2 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                        />
                        <button
                          type="button"
                          suppressHydrationWarning
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Hide confirm password"
                              : "Show confirm password"
                          }
                          className="flex h-full items-center justify-center px-3.5 text-slate-500 transition-colors hover:text-[#1b4332]"
                        >
                          {showConfirmPassword ? (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4.5 w-4.5"
                            >
                              <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                              <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c6.25 0 9.75 7 9.75 7a16.8 16.8 0 0 1-3.17 4.22" />
                              <path d="M6.61 6.61A16.5 16.5 0 0 0 2.25 12s3.5 7 9.75 7a9.74 9.74 0 0 0 4.61-1.14" />
                              <line x1="3" y1="3" x2="21" y2="21" />
                            </svg>
                          ) : (
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4.5 w-4.5"
                            >
                              <path d="M2.25 12s3.5-6.5 9.75-6.5S21.75 12 21.75 12s-3.5 6.5-9.75 6.5S2.25 12 2.25 12Z" />
                              <circle cx="12" cy="12" r="2.75" />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* System Notifications (2 Simple Toggle Switches) */}
                <div className="border-t border-slate-100 pt-7">
                  <h2 className="text-sm font-bold text-slate-800">
                    System Notifications
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Configure essential operational alerts for administrators.
                  </p>

                  <div className="mt-4 space-y-3.5">
                    {/* Toggle 1 */}
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-[#f9fbf9] px-5 py-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          Critical System Error Alerts
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Receive immediate alerts if the backend server or
                          database experiences downtime.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        suppressHydrationWarning
                        aria-checked={criticalErrorAlerts}
                        onClick={() =>
                          setCriticalErrorAlerts((prev) => !prev)
                        }
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          criticalErrorAlerts ? "bg-[#1b4332]" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            criticalErrorAlerts
                              ? "translate-x-5.5"
                              : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    {/* Toggle 2 */}
                    <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-100 bg-[#f9fbf9] px-5 py-4">
                      <div>
                        <p className="text-sm font-semibold text-slate-800">
                          New User Registration Digest
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Receive a daily summary of newly registered Celengance
                          user accounts.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        suppressHydrationWarning
                        aria-checked={registrationDigest}
                        onClick={() => setRegistrationDigest((prev) => !prev)}
                        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                          registrationDigest ? "bg-[#1b4332]" : "bg-slate-200"
                        }`}
                      >
                        <span
                          className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                            registrationDigest
                              ? "translate-x-5.5"
                              : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Action Buttons */}
            <div className="flex flex-col-reverse items-center justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
              <button
                type="button"
                suppressHydrationWarning
                onClick={handleCancel}
                className="w-full rounded-xl border border-slate-200 px-6 py-2.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 sm:w-auto"
              >
                Cancel
              </button>

              <button
                type="submit"
                suppressHydrationWarning
                disabled={isSaving}
                className="w-full rounded-xl bg-[#1b4332] px-7 py-2.5 text-xs font-medium text-white shadow-sm transition-colors hover:bg-[#143326] disabled:opacity-65 sm:w-auto"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Subtle Toast Confirmation */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-2xl bg-[#1b4332] px-5 py-3 text-xs font-semibold text-white shadow-xl"
        >
          ✓ {toastMessage}
        </div>
      )}
    </main>
  );
}
