"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, CalendarDays, DoorOpen, LogOut, Users } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { RoleBadge } from "./role-badge";
import { Avatar } from "./avatar";
import { ThemeToggle } from "./theme-toggle";

export function Header() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  if (!user) return null;

  const links = [
    { href: "/", label: "Bookings", icon: CalendarDays },
    ...(user.role === "OWNER" || user.role === "ADMIN"
      ? [{ href: "/insights", label: "Insights", icon: BarChart3 }]
      : []),
    ...(user.role === "ADMIN"
      ? [{ href: "/users", label: "Users", icon: Users }]
      : []),
  ];

  return (
    <header className="sticky top-0 z-20 border-b border-zinc-200/70 bg-white/70 backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-950/70">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <DoorOpen className="h-4.5 w-4.5" />
            </span>
            <span className="text-sm font-bold tracking-tight">
              Meeting
              <span className="text-indigo-600 dark:text-indigo-400">
                Room
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 rounded-full bg-zinc-100/80 p-1 dark:bg-zinc-900/80">
            {links.map((l) => {
              const active = pathname === l.href;
              const Icon = l.icon;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-all ${
                    active
                      ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-100"
                      : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {l.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2.5">
            <Avatar name={user.name} size="sm" />
            <div className="hidden sm:block">
              <p className="text-sm font-semibold leading-tight">
                {user.name}
              </p>
            </div>
            <RoleBadge role={user.role} />
          </div>
          <ThemeToggle />
          <button
            onClick={() => {
              logout();
              router.push("/login");
            }}
            title="Log out"
            className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
