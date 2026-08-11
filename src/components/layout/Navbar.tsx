"use client";

import {useEffect, useState} from "react";

interface NavbarProps {
  title: string;
}

interface User {
  name: string;
  role: string;
}

export default function Navbar({title}: NavbarProps) {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const data = localStorage.getItem("user");

    if (data) {
      setUser(JSON.parse(data));
    }

    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return (
    <header className="flex items-center justify-between border-b border-slate-200 bg-white shadow-sm">
      <div>
        <h2 className="text-lg font-semibold text-slate-900 px-4">{title}</h2>
        <p className="text-sm text-slate-500 px-4">
          Monitor infrastructure performance in real time
        </p>
      </div>

      <div className="mr-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
          {user?.name?.charAt(0).toUpperCase() ?? "U"}
        </div>

        <div className="leading-tight">
          <p className="text-sm font-semibold text-slate-900">
            {user?.name ?? "Guest"}
          </p>

          <p className="text-xs uppercase text-slate-500">
            {user?.role ?? "-"}
          </p>
        </div>
      </div>
    </header>
  );
}
