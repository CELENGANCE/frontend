import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="celengance-landing-canvas relative min-h-screen w-full text-[#10241a]">
      <Sidebar autoHide />
      <div className="min-h-screen w-full">{children}</div>
    </div>
  );
}
