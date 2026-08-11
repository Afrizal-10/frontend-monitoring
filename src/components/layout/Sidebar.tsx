"use client";

import Link from "next/link";
import Image from "next/image";
import {usePathname, useRouter} from "next/navigation";
import {useState} from "react";
import {
  MdDashboard,
  MdHistory,
  MdLogout,
  MdExpandLess,
  MdExpandMore,
  MdChevronLeft,
  MdChevronRight,
  MdViewInAr,
  MdAccountCircle,
  MdWaterDrop,
  MdThermostat,
} from "react-icons/md";

// Types
interface MenuItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

interface MenuGroup {
  title: string;
  items: MenuItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    title: "MAIN",
    items: [
      {label: "Dashboard", href: "/dashboard", icon: <MdDashboard size={20} />},
    ],
  },
  {
    title: "MONITORING",
    items: [
      {
        label: "Temperature Monitoring",
        href: "/dashboard/temperature",
        icon: <MdThermostat size={20} />,
      },
      {
        label: "Humidity Monitoring",
        href: "/dashboard/humidity",
        icon: <MdWaterDrop size={20} />,
      },
      {
        label: "History",
        href: "/dashboard/history",
        icon: <MdHistory size={20} />,
      },
    ],
  },
  {
    title: "VISUALIZATION",
    items: [
      {
        label: "3D Data Center",
        href: "/dashboard/3d",
        icon: <MdViewInAr size={20} />,
      },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      {
        label: "Profile",
        href: "/dashboard/profile",
        icon: <MdAccountCircle size={20} />,
      },
    ],
  },
];

// Helpers
function isPathActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === href;
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarHeader({collapsed}: {collapsed: boolean}) {
  return (
    <div
      className={`flex h-[72px] items-center gap-3 border-b border-slate-800 ${
        collapsed ? "justify-center px-2" : "px-6"
      }`}
    >
      <Image
        src="/image/pln_icon_plus.png"
        alt="Logo Monitoring"
        width={36}
        height={36}
        className="shrink-0 object-contain"
      />

      {!collapsed && (
        <div className="overflow-hidden whitespace-nowrap">
          <p className="text-base font-bold leading-tight text-blue-500">PLN</p>
          <p className="text-base font-bold leading-tight text-white">
            ICON PLUS
          </p>
        </div>
      )}
    </div>
  );
}

function NavItem({
  item,
  isActive,
  collapsed,
}: {
  item: MenuItem;
  isActive: boolean;
  collapsed: boolean;
}) {
  return (
    <li className="relative">
      <Link
        href={item.href}
        title={collapsed ? item.label : undefined}
        className={`group/nav flex items-center gap-3 rounded-xl py-2.5 text-sm font-medium transition-all duration-200 ${
          collapsed ? "justify-center px-0" : "px-4"
        } ${
          isActive
            ? "bg-slate-600 text-white shadow-sm shadow-blue-900/40"
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        }`}
      >
        <span className="shrink-0">{item.icon}</span>
        {!collapsed && <span className="truncate">{item.label}</span>}
      </Link>

      {/* Tooltip label, hanya muncul saat sidebar collapsed */}
      {collapsed && (
        <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg ring-1 ring-slate-700 transition-opacity duration-150 group-hover/nav:opacity-100">
          {item.label}
        </span>
      )}
    </li>
  );
}

function NavGroup({
  group,
  isOpen,
  pathname,
  collapsed,
  onToggle,
}: {
  group: MenuGroup;
  isOpen: boolean;
  pathname: string;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="mb-4">
      {!collapsed ? (
        <button
          onClick={onToggle}
          className="flex w-full items-center justify-between px-4 py-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500 transition-colors hover:text-slate-300"
        >
          <span>{group.title}</span>
          {isOpen ? <MdExpandLess size={16} /> : <MdExpandMore size={16} />}
        </button>
      ) : (
        // Mode collapsed: judul grup diganti garis pemisah tipis
        <div className="mx-4 mb-2 border-t border-slate-800" />
      )}

      {(isOpen || collapsed) && (
        <ul className="mt-1 space-y-1 px-3">
          {group.items.map((item) => (
            <NavItem
              key={item.href}
              item={item}
              isActive={isPathActive(pathname, item.href)}
              collapsed={collapsed}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function LogoutButton({
  onLogout,
  collapsed,
}: {
  onLogout: () => void;
  collapsed: boolean;
}) {
  return (
    <div className="border-t border-slate-800 px-3 py-4">
      <button
        onClick={onLogout}
        title={collapsed ? "Logout" : undefined}
        className={`group/logout relative flex w-full items-center gap-3 rounded-xl py-2.5 text-sm font-medium text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400 ${
          collapsed ? "justify-center px-0" : "px-4"
        }`}
      >
        <MdLogout size={20} className="shrink-0" />
        {!collapsed && <span>Logout</span>}

        {collapsed && (
          <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 -translate-y-1/2 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg ring-1 ring-slate-700 transition-opacity duration-150 group-hover/logout:opacity-100">
            Logout
          </span>
        )}
      </button>
    </div>
  );
}

function CollapseToggle({
  collapsed,
  onClick,
}: {
  collapsed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      aria-label={collapsed ? "Buka sidebar" : "Tutup sidebar"}
      className="absolute -right-3 top-[26px] flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-md transition-colors hover:bg-slate-50 hover:text-blue-600"
    >
      {collapsed ? <MdChevronRight size={16} /> : <MdChevronLeft size={16} />}
    </button>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    Object.fromEntries(MENU_GROUPS.map((group) => [group.title, true])),
  );

  function toggleGroup(title: string) {
    setOpenGroups((prev) => ({...prev, [title]: !prev[title]}));
  }

  function toggleCollapsed() {
    setCollapsed((prev) => !prev);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/login");
  }

  return (
    <aside
      className={`sticky top-0 flex h-screen flex-shrink-0 flex-col border-r border-slate-800 bg-slate-900 shadow-xl transition-[width] duration-300 ease-in-out ${
        collapsed ? "w-[76px]" : "w-64"
      }`}
    >
      <SidebarHeader collapsed={collapsed} />

      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-5">
        {MENU_GROUPS.map((group) => (
          <NavGroup
            key={group.title}
            group={group}
            isOpen={openGroups[group.title]}
            pathname={pathname}
            collapsed={collapsed}
            onToggle={() => toggleGroup(group.title)}
          />
        ))}
      </nav>

      <LogoutButton onLogout={handleLogout} collapsed={collapsed} />

      <CollapseToggle collapsed={collapsed} onClick={toggleCollapsed} />
    </aside>
  );
}
