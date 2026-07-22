"use client";

import { useEffect, useState } from "react";
import { BarChart3, CalendarDays, Clock, Crown } from "lucide-react";
import { api } from "@/lib/api";
import type { GroupedBookings, Summary } from "@/lib/types";
import { RequireAuth } from "@/components/require-auth";
import { ErrorAlert } from "@/components/alert";
import { RoleBadge } from "@/components/role-badge";
import { Avatar } from "@/components/avatar";
import { CardListSkeleton, Skeleton } from "@/components/skeleton";

function fmt(iso: string) {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function hours(mins: number) {
  return (mins / 60).toFixed(1).replace(/\.0$/, "");
}

function StatCard({
  icon: Icon,
  label,
  value,
  accent,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${accent}`}
      >
        <Icon className="h-4.5 w-4.5" />
      </span>
      <p className="mt-3 text-2xl font-bold tracking-tight">{value}</p>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">{label}</p>
    </div>
  );
}

function InsightsPage() {
  const [grouped, setGrouped] = useState<GroupedBookings[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api<GroupedBookings[]>("/bookings/grouped"),
      api<Summary>("/bookings/summary"),
    ])
      .then(([g, s]) => {
        setGrouped(g);
        setSummary(s);
      })
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load insights"),
      )
      .finally(() => setLoading(false));
  }, []);

  const totalMinutes =
    summary?.perUser.reduce((s, u) => s + u.totalMinutesBooked, 0) ?? 0;
  const top = summary?.perUser.reduce(
    (best, u) => (u.totalBookings > (best?.totalBookings ?? 0) ? u : best),
    null as Summary["perUser"][number] | null,
  );
  const maxMinutes = Math.max(
    1,
    ...(summary?.perUser.map((u) => u.totalMinutesBooked) ?? [1]),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Insights</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Who is using the room, and how much.
        </p>
      </div>

      <ErrorAlert message={error} />

      {loading && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
            <Skeleton className="h-32" />
          </div>
          <CardListSkeleton rows={3} />
        </>
      )}

      {summary && (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              icon={CalendarDays}
              label="Total bookings"
              value={String(summary.totalBookings)}
              accent="bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400"
            />
            <StatCard
              icon={Clock}
              label="Hours booked"
              value={`${hours(totalMinutes)}h`}
              accent="bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400"
            />
            <StatCard
              icon={Crown}
              label="Most active"
              value={top && top.totalBookings > 0 ? top.name : "—"}
              accent="bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400"
            />
          </div>

          <section className="rounded-2xl border border-zinc-200/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70">
            <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
              <BarChart3 className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
              Usage per user
            </h2>
            <div className="space-y-4">
              {summary.perUser.map((u) => (
                <div key={u.userId} className="flex items-center gap-3">
                  <Avatar name={u.name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 flex items-baseline justify-between gap-2">
                      <span className="flex items-center gap-2 truncate text-sm font-semibold">
                        {u.name}
                        <RoleBadge role={u.role} />
                      </span>
                      <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                        {u.totalBookings} booking
                        {u.totalBookings === 1 ? "" : "s"} ·{" "}
                        {hours(u.totalMinutesBooked)}h
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all"
                        style={{
                          width: `${(u.totalMinutesBooked / maxMinutes) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      <section className="space-y-3">
        <h2 className="px-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
          Bookings by user
        </h2>
        {grouped.map((g) => (
          <details
            key={g.user.id}
            className="group rounded-2xl border border-zinc-200/70 bg-white/80 shadow-sm backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70"
          >
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <Avatar name={g.user.name} size="sm" />
              <span className="font-semibold">{g.user.name}</span>
              <RoleBadge role={g.user.role} />
              <span className="ml-auto rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
                {g.bookings.length}
              </span>
            </summary>
            <div className="border-t border-zinc-100 px-4 py-3 dark:border-zinc-800">
              {g.bookings.length === 0 ? (
                <p className="text-sm text-zinc-400 dark:text-zinc-500">
                  No bookings.
                </p>
              ) : (
                <ul className="space-y-1.5 text-sm text-zinc-600 dark:text-zinc-300">
                  {g.bookings.map((b) => (
                    <li key={b.id} className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-zinc-300 dark:text-zinc-600" />
                      {fmt(b.startTime)} → {fmt(b.endTime)}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </details>
        ))}
      </section>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["OWNER", "ADMIN"]}>
      <InsightsPage />
    </RequireAuth>
  );
}
