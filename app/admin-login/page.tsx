import type { Metadata } from "next";
import { Suspense } from "react";
import AuthSplitScreen from "@/components/auth/AuthSplitScreen";

export const metadata: Metadata = {
  title: "Admin Sign In | Celengance",
  description: "Sign in to the Celengance administrator portal.",
};

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#fcfdfc]" />}>
      <AuthSplitScreen mode="sign-in" adminLogin />
    </Suspense>
  );
}
