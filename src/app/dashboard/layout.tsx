"use client";

import {useLayoutEffect} from "react";
import {useRouter} from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";

export default function DashboardRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  useLayoutEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/auth/me`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          router.replace("/login");
        }
      } catch {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        router.replace("/login");
      }
    };

    checkAuth();
  }, [router]);

  return <DashboardLayout title="Dashboard">{children}</DashboardLayout>;
}
