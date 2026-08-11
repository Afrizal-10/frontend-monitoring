"use client";

import {useState} from "react";
import {User, Mail, Pencil} from "lucide-react";

import type {UserProfile} from "@/app/dashboard/profile/page";
import EditProfileModal from "./EditProfileModal";

interface ProfileCardProps {
  user: UserProfile;
  onUpdated: () => void;
}

/** Ambil sampai 2 huruf inisial dari nama, mis. "Budi Santoso" -> "BS". */
function getInitials(name: string | undefined): string {
  if (!name) return "U";

  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function Badge({label, tone}: {label: string; tone: "blue" | "green" | "red"}) {
  const toneClassName = {
    blue: "bg-blue-100 text-blue-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
  }[tone];

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${toneClassName}`}
    >
      {label}
    </span>
  );
}

function EmployeeIdCard({employeeId}: {employeeId: string}) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-slate-50 p-4">
      <div className="rounded-lg bg-blue-100 p-3">
        <User size={20} className="text-blue-700" />
      </div>

      <div>
        <p className="text-xs text-slate-500">Employee ID</p>
        <p className="font-semibold text-slate-900">{employeeId}</p>
      </div>
    </div>
  );
}

export default function ProfileCard({user, onUpdated}: ProfileCardProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const initials = getInitials(user.name);
  const isActive = user.status === "ACTIVE";

  function handleUpdated() {
    setIsEditOpen(false);
    onUpdated();
  }

  return (
    <>
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <div className="flex flex-col items-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full bg-blue-100 text-4xl font-bold text-blue-700">
            {initials}
          </div>

          <h2 className="mt-5 text-2xl font-bold text-slate-900">
            {user.name}
          </h2>

          <div className="mt-2 flex items-center gap-2 text-slate-500">
            <Mail size={16} />
            <span>{user.email}</span>
          </div>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Badge label={user.role} tone="blue" />
            <Badge label={user.status} tone={isActive ? "green" : "red"} />
          </div>

          <button
            type="button"
            onClick={() => setIsEditOpen(true)}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-800"
          >
            <Pencil size={18} />
            Edit Profile
          </button>
        </div>
      </div>

      <EditProfileModal
        open={isEditOpen}
        user={user}
        onClose={() => setIsEditOpen(false)}
        onUpdated={handleUpdated}
      />
    </>
  );
}
