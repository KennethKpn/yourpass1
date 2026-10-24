"use client";

import * as React from "react";
import { Sidebar, SidebarToggle } from "@/components/dashboard/sidebar";

export default function OrganizerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-muted/30">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      
      <div className="lg:ml-80">
        {/* Mobile Header */}
        <div className="lg:hidden sticky top-0 z-30 bg-background border-b border-border px-4 py-3 flex items-center gap-4">
          <SidebarToggle isOpen={sidebarOpen} onToggle={() => setSidebarOpen(true)} />
          <h1 className="font-semibold">Dashboard</h1>
        </div>

        {/* Main Content */}
        <main className="min-h-screen">
          {children}
        </main>
      </div>
    </div>
  );
}
