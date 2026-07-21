"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import type { Role } from "@/lib/types";

export function RequireAuth({
  roles,
  children,
}: {
  roles?: Role[];
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="space-y-4 pt-4">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-zinc-200/70 dark:bg-zinc-800/70" />
        <div className="h-36 animate-pulse rounded-2xl bg-zinc-200/50 dark:bg-zinc-800/50" />
        <div className="h-64 animate-pulse rounded-2xl bg-zinc-200/50 dark:bg-zinc-800/50" />
      </div>
    );
  }

  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto mt-16 max-w-sm rounded-2xl border border-zinc-200 bg-white p-8 text-center shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-400" />
        <p className="mt-3 font-semibold">No access</p>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Your role ({user.role}) does not have access to this page.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
