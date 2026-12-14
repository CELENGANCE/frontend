"use client";

import React, { createContext, useContext, useState } from "react";

export type AdminSectionId =
  | "dashboard"
  | "user-management"
  | "ai-consultant"
  | "system-monitoring";

interface AdminSectionContextValue {
  activeSection: AdminSectionId;
  setActiveSection: (section: AdminSectionId) => void;
}

const AdminSectionContext = createContext<AdminSectionContextValue>({
  activeSection: "dashboard",
  setActiveSection: () => {},
});

export function AdminSectionProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeSection, setActiveSection] =
    useState<AdminSectionId>("dashboard");

  return (
    <AdminSectionContext.Provider value={{ activeSection, setActiveSection }}>
      {children}
    </AdminSectionContext.Provider>
  );
}

export function useAdminSection() {
  return useContext(AdminSectionContext);
}
