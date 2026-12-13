import type { Metadata } from "next";
import { Suspense } from "react";
import AuthSplitScreen from "@/components/auth/AuthSplitScreen";

export const metadata: Metadata = {
  title: "Sign In | Celengance",
  description: "Welcome back to Celengance. Sign in to manage your personal finance and savings goals.",
};

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#fcfdfc]" />}>
      <AuthSplitScreen mode="sign-in" />
    </Suspense>
  );
}
