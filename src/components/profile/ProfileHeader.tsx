"use client";

import {UserCircle2} from "lucide-react";

export default function ProfileHeader() {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
      <div className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-100">
          <UserCircle2 size={30} className="text-blue-700" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">Profile</h1>

          <p className="mt-1 text-sm text-slate-500">
            View and manage your account information.
          </p>
        </div>
      </div>
    </div>
  );
}
