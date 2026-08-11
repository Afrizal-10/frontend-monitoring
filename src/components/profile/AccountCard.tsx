"use client";

import {useRouter} from "next/navigation";
import {BadgeCheck, Building2, IdCard, LogOut, ShieldCheck} from "lucide-react";

import type {UserProfile} from "@/app/dashboard/profile/page";

interface AccountCardProps {
  user: UserProfile;
}

interface InfoRowConfig {
  label: string;
  value: string;
  icon: React.ReactNode;
  iconClassName: string;
  valueClassName?: string;
}

function InfoRow({
  label,
  value,
  icon,
  iconClassName,
  valueClassName,
}: InfoRowConfig) {
  return (
    <div className="flex items-center gap-4 rounded-lg bg-slate-50 p-4">
      <div className={`rounded-lg p-3 ${iconClassName}`}>{icon}</div>

      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className={`font-semibold text-slate-900 ${valueClassName ?? ""}`}>
          {value}
        </p>
      </div>
    </div>
  );
}

function buildAccountRows(user: UserProfile): InfoRowConfig[] {
  return [
    {
      label: "Account ID",
      value: user.id,
      icon: <IdCard size={20} className="text-blue-700" />,
      iconClassName: "bg-blue-100",
      valueClassName: "break-all",
    },
    {
      label: "Role",
      value: user.role,
      icon: <ShieldCheck size={20} className="text-indigo-700" />,
      iconClassName: "bg-indigo-100",
    },
    {
      label: "Department",
      value: user.department,
      icon: <Building2 size={20} className="text-amber-700" />,
      iconClassName: "bg-amber-100",
    },
    {
      label: "Status",
      value: user.status,
      icon: <BadgeCheck size={20} className="text-green-700" />,
      iconClassName: "bg-green-100",
      valueClassName:
        user.status === "ACTIVE" ? "text-green-600" : "text-red-600",
    },
  ];
}

export default function AccountCard({user}: AccountCardProps) {
  const router = useRouter();
  const rows = buildAccountRows(user);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Account</h2>
          <p className="mt-1 text-sm text-slate-500">
            Account information and access.
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>

      <div className="space-y-4">
        {rows.map((row) => (
          <InfoRow key={row.label} {...row} />
        ))}
      </div>
    </div>
  );
}
