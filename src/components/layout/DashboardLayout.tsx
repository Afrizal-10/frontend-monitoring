"use client";

import {usePathname} from "next/navigation";

import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";

interface DashboardLayoutProps {
  title: string;
  children: React.ReactNode;
}

export default function DashboardLayout({
  title,
  children,
}: DashboardLayoutProps) {
  const pathname = usePathname();

  const is3DPage = pathname === "/dashboard/3d";

  return (
    <div className="flex min-h-screen bg-[#F5F7FA]">
      <Sidebar />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <Navbar title={title} />

        <main
          className={is3DPage ? "flex-1 overflow-hidden" : "flex-1 p-6 lg:p-8"}
        >
          {is3DPage ? (
            children
          ) : (
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              {children}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
