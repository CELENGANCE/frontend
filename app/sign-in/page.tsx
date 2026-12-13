import type { Metadata } from "next";
import { Suspense } from "react";
import AuthSplitScreen from "@/components/auth/AuthSplitScreen";

export const metadata: Metadata = {
  title: "Sign In | Celengance",
  description: "Masuk ke panel admin Celengance.",
};

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#fcfdfc]" />}>
      <AuthSplitScreen />
    </Suspense>
  );
}
