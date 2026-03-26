"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  DollarSign,
  GraduationCap,
  CalendarDays,
  FlaskConical,
  School,
  PanelLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { label: "Home", href: "/dashboard", icon: LayoutDashboard },
  { label: "Finance", href: "/dashboard/finance", icon: DollarSign },
  { label: "Grades", href: "/dashboard/grades", icon: GraduationCap },
  { label: "Schedule", href: "/dashboard/schedule", icon: CalendarDays },
  { label: "Tests", href: "/dashboard/tests", icon: FlaskConical },
  { label: "College", href: "/dashboard/college", icon: School },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "flex h-screen flex-col border-r border-ds-border bg-bg-base transition-all duration-200",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-ds-border px-4">
        {!collapsed && (
          <span className="text-lg font-semibold text-text-heading">Life OS</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={cn(
            "rounded-md p-1.5 text-text-secondary hover:bg-bg-sunken hover:text-text-heading",
            collapsed && "mx-auto"
          )}
        >
          <PanelLeft
            size={20}
            className={cn(
              "transition-transform duration-200",
              collapsed && "rotate-180"
            )}
          />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-2">
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sage-tint text-sage"
                  : "text-text-secondary hover:bg-bg-sunken hover:text-text-heading"
              )}
            >
              <item.icon size={20} className="shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
