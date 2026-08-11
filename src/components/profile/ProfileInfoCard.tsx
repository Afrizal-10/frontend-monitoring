"use client";

import {
  BadgeCheck,
  Building2,
  IdCard,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";

import type {UserProfile} from "@/app/dashboard/profile/page";

interface ProfileInfoCardProps {
  user: UserProfile;
}

interface InfoItemConfig {
  icon: React.ReactNode;
  iconClassName: string;
  title: string;
  value: string;
  valueClassName?: string;
}

function InfoItem({
  icon,
  iconClassName,
  title,
  value,
  valueClassName,
}: InfoItemConfig) {
  return (
    <div className="flex items-start gap-4 rounded-lg bg-slate-50 p-4">
      <div className={`rounded-lg p-3 ${iconClassName}`}>{icon}</div>

      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p
          className={`mt-1 font-semibold text-slate-900 ${valueClassName ?? ""}`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

function buildInfoItems(user: UserProfile): InfoItemConfig[] {
  const isActive = user.status === "ACTIVE";

  return [
    {
      icon: <IdCard size={20} />,
      iconClassName: "bg-blue-100 text-blue-700",
      title: "Employee ID",
      value: user.employeeId,
    },
    {
      icon: <User size={20} />,
      iconClassName: "bg-indigo-100 text-indigo-700",
      title: "Full Name",
      value: user.name,
    },
    {
      icon: <Mail size={20} />,
      iconClassName: "bg-purple-100 text-purple-700",
      title: "Email",
      value: user.email,
    },
    {
      icon: <Building2 size={20} />,
      iconClassName: "bg-amber-100 text-amber-700",
      title: "Department",
      value: user.department,
    },
    {
      icon: <ShieldCheck size={20} />,
      iconClassName: "bg-cyan-100 text-cyan-700",
      title: "Role",
      value: user.role,
    },
    {
      icon: <BadgeCheck size={20} />,
      iconClassName: "bg-green-100 text-green-700",
      title: "Status",
      value: user.status,
      valueClassName: isActive ? "text-green-600" : "text-red-600",
    },
  ];
}

export default function ProfileInfoCard({user}: ProfileInfoCardProps) {
  const items = buildInfoItems(user);

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">
          Personal Information
        </h2>
        <p className="mt-1 text-sm text-slate-500">Your account information.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <InfoItem key={item.title} {...item} />
        ))}
      </div>
    </div>
  );
}
