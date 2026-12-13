import type { Metadata } from "next";
import { Suspense } from "react";
import AuthSplitScreen from "@/components/auth/AuthSplitScreen";

export const metadata: Metadata = {
  title: "Create an Account | Celengance",
  description: "Create your Celengance account to start building smarter savings habits.",
};

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full bg-[#fcfdfc]" />}>
      <AuthSplitScreen mode="sign-up" />
    </Suspense>
  );
}
