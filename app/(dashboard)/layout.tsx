import React from "react";
import { Sidebar } from "@/components/layout/Sidebar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="celengance-landing-canvas flex min-h-screen w-full text-[#10241a]">
      <Sidebar autoHide={false} className="hidden shrink-0 lg:flex" />
      <div className="min-h-screen min-w-0 flex-1">{children}</div>
    </div>
  );
}
