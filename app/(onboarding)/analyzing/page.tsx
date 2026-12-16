"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import OnboardingNavbar from "@/components/onboarding/OnboardingNavbar";

export default function AnalyzingPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/financial-profile");
  }, [router]);

  return (
    <div className="celengance-landing-canvas min-h-screen">
      <OnboardingNavbar />
      <p className="py-16 text-center text-sm text-slate-500">
        Loading your saved financial profile...
      </p>
    </div>
  );
}
