import type { Metadata } from "next";
import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import LandingSections from "@/components/landing/LandingSections";
import Footer from "@/components/landing/Footer";

export const metadata: Metadata = {
  title: "Celengance | Your Intelligent Financial Companion",
  description:
    "Analyze your financial habits, create smarter strategies, and achieve your goals with AI-powered guidance.",
};

export default function LandingPage() {
  return (
    <div className="celengance-landing-canvas min-h-screen w-full text-[#10241a]">
      <Navbar />
      <main>
        <HeroSection />
        <LandingSections />
      </main>
      <Footer />
    </div>
  );
}
