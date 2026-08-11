"use client";

import AccountCard from "@/components/profile/AccountCard";
import ProfileCard from "@/components/profile/ProfileCard";
import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileInfoCard from "@/components/profile/ProfileInfoCard";
import SecurityCard from "@/components/profile/SecurityCard";
import {useEffect, useState} from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export interface UserProfile {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: "ADMIN" | "OPERATOR";
  department: string;
  status: "ACTIVE" | "INACTIVE";
}

export default function Page() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  async function fetchProfile() {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message);
      }

      setUser(json.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 animate-pulse rounded-xl bg-slate-100" />

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="h-80 animate-pulse rounded-xl bg-slate-100" />
          <div className="lg:col-span-2 h-80 animate-pulse rounded-xl bg-slate-100" />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-52 animate-pulse rounded-xl bg-slate-100" />
          <div className="h-52 animate-pulse rounded-xl bg-slate-100" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-8 text-center text-red-600">
        Failed to load profile.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ProfileHeader />

      <div className="grid gap-6 lg:grid-cols-3">
        <ProfileCard user={user} onUpdated={fetchProfile} />
        <div className="lg:col-span-2">
          <ProfileInfoCard user={user} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <SecurityCard />

        <AccountCard user={user} />
      </div>
    </div>
  );
}
