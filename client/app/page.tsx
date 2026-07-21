"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, CalendarPlus, Clock, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Booking } from "@/lib/types";
import { RequireAuth } from "@/components/require-auth";
import { ErrorAlert, SuccessAlert } from "@/components/alert";
import { RoleBadge } from "@/components/role-badge";
import { Avatar } from "@/components/avatar";

function fmtTime(iso: string) {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
}

function fmtDay(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function duration(startIso: string, endIso: string) {
  const mins = Math.round(
    (new Date(endIso).getTime() - new Date(startIso).getTime()) / 60_000,
  );
  if (mins <= 0 || Number.isNaN(mins)) return null;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return [h ? `${h}h` : null, m ? `${m}m` : null].filter(Boolean).join(" ");
}

const inputCls =
  "rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-shadow focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-indigo-600 dark:focus:ring-indigo-950 dark:[color-scheme:dark]";

function BookingsPage() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    return api<Booking[]>("/bookings")
      .then((data) => setBookings(data))
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load bookings"),
      );
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const byDay = useMemo(() => {
    const groups = new Map<string, Booking[]>();
    for (const b of bookings) {
      const key = new Date(b.startTime).toDateString();
      groups.set(key, [...(groups.get(key) ?? []), b]);
    }
    return [...groups.entries()];
  }, [bookings]);

  const liveDuration = start && end ? duration(start, end) : null;

  const canDelete = (b: Booking) =>
    user!.role === "ADMIN" || user!.role === "OWNER" || b.userId === user!.id;

  async function createBooking(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setBusy(true);
    try {
      // datetime-local values are local time; convert to UTC ISO for the API
      await api("/bookings", {
        method: "POST",
        body: {
          startTime: new Date(start).toISOString(),
          endTime: new Date(end).toISOString(),
        },
      });
      setSuccess("Room booked.");
      setStart("");
      setEnd("");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create booking");
    } finally {
      setBusy(false);
    }
  }

  async function deleteBooking(id: number) {
    setError(null);
    setSuccess(null);
    try {
      await api(`/bookings/${id}`, { method: "DELETE" });
      setSuccess(`Booking #${id} deleted.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete booking");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Bookings</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Reserve the meeting room — back-to-back is fine, overlaps are not.
        </p>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form
        onSubmit={createBooking}
        className="rounded-2xl border border-zinc-200/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70"
      >
        <p className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <CalendarPlus className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
          New reservation
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              From
            </label>
            <input
              type="datetime-local"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              required
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              To
            </label>
            <input
              type="datetime-local"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              required
              className={inputCls}
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:shadow-lg hover:brightness-110 disabled:opacity-50"
          >
            {busy ? "Booking…" : "Book room"}
          </button>
          {liveDuration && (
            <span className="flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-600 ring-1 ring-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-indigo-900">
              <Clock className="h-3.5 w-3.5" />
              {liveDuration}
            </span>
          )}
        </div>
        <p className="mt-3 text-xs text-zinc-400 dark:text-zinc-500">
          Times are in your local timezone.
        </p>
      </form>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white/50 p-12 text-center dark:border-zinc-700 dark:bg-zinc-900/40">
          <CalendarDays className="mx-auto h-10 w-10 text-zinc-300 dark:text-zinc-600" />
          <p className="mt-3 font-semibold text-zinc-600 dark:text-zinc-300">
            No bookings yet
          </p>
          <p className="mt-1 text-sm text-zinc-400 dark:text-zinc-500">
            The room is all yours — grab a slot above.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {byDay.map(([day, dayBookings]) => (
            <section key={day}>
              <h2 className="mb-2 flex items-center gap-2 px-1 text-sm font-semibold text-zinc-500 dark:text-zinc-400">
                <CalendarDays className="h-4 w-4" />
                {fmtDay(dayBookings[0].startTime)}
              </h2>
              <div className="space-y-2">
                {dayBookings.map((b) => {
                  const mine = b.userId === user!.id;
                  return (
                    <div
                      key={b.id}
                      className={`group flex items-center gap-4 rounded-2xl border bg-white/80 p-4 shadow-sm backdrop-blur transition-shadow hover:shadow-md dark:bg-zinc-900/70 ${
                        mine
                          ? "border-indigo-200 ring-1 ring-indigo-100 dark:border-indigo-800 dark:ring-indigo-950"
                          : "border-zinc-200/70 dark:border-zinc-800/70"
                      }`}
                    >
                      <div className="flex min-w-32 flex-col">
                        <span className="text-sm font-bold tabular-nums">
                          {fmtTime(b.startTime)} – {fmtTime(b.endTime)}
                        </span>
                        <span className="mt-0.5 flex items-center gap-1 text-xs text-zinc-400 dark:text-zinc-500">
                          <Clock className="h-3 w-3" />
                          {duration(b.startTime, b.endTime)}
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 items-center gap-2.5">
                        <Avatar name={b.user?.name ?? "?"} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {b.user?.name}
                            {mine && (
                              <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                                you
                              </span>
                            )}
                          </p>
                          <div className="mt-0.5">
                            {b.user && <RoleBadge role={b.user.role} />}
                          </div>
                        </div>
                      </div>
                      {canDelete(b) && (
                        <button
                          onClick={() => void deleteBooking(b.id)}
                          title="Delete booking"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-300 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:text-zinc-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth>
      <BookingsPage />
    </RequireAuth>
  );
}
