import type { Metadata } from "next";
import React from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import { AdminSectionProvider } from "@/components/admin/AdminSectionContext";

export const metadata: Metadata = {
  title: "Admin Dashboard | Celengance",
  description:
    "Celengance Admin Console for user management, AI consultant monitoring, announcements, and system health.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminSectionProvider>
      <div className="celengance-landing-canvas relative min-h-screen w-full text-[#10241a]">
        <AdminSidebar />
        <div className="ml-64 min-h-screen">{children}</div>
      </div>
    </AdminSectionProvider>
  );
}
