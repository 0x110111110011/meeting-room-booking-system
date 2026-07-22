"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DoorOpen, KeyRound, LogIn, User as UserIcon } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { ErrorAlert } from "@/components/alert";
import { Avatar } from "@/components/avatar";
import type { Role } from "@/lib/types";
import { RoleBadge } from "@/components/role-badge";

const DEMO_ACCOUNTS: { name: string; password: string; role: Role }[] = [
  { name: "admin", password: "admin123", role: "ADMIN" },
  { name: "owner", password: "owner123", role: "OWNER" },
  { name: "alice", password: "alice123", role: "USER" },
  { name: "bob", password: "bob12345", role: "USER" },
];

const inputCls =
  "w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-9 pr-3 text-sm transition-shadow focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-indigo-600 dark:focus:ring-indigo-950";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/");
  }, [loading, user, router]);

  async function doLogin(n: string, p: string) {
    setError(null);

    if (!n.trim() && !p) {
      setError("Please enter your name and password.");
      return;
    }
    if (!n.trim()) {
      setError("Please enter your name.");
      return;
    }
    if (!p) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await login(n, p);
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Login failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto mt-10 max-w-sm space-y-5">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
          <DoorOpen className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-2xl font-bold tracking-tight">
          Meeting
          <span className="text-indigo-600 dark:text-indigo-400">Room</span>
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Book the room. One place, zero conflicts.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void doLogin(name, password);
        }}
        noValidate
        className="space-y-4 rounded-2xl border border-zinc-200/70 bg-white/80 p-6 shadow-xl shadow-zinc-200/40 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70 dark:shadow-black/40"
      >
        <ErrorAlert message={error} />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Name
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputCls}
              placeholder="admin"
            />
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-zinc-700 dark:text-zinc-300">
            Password
          </label>
          <div className="relative">
            <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className={inputCls}
              placeholder="••••••••"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:shadow-lg hover:shadow-indigo-500/30 hover:brightness-110 disabled:opacity-50"
        >
          <LogIn className="h-4 w-4" />
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>

      <div className="rounded-2xl border border-zinc-200/70 bg-white/60 p-4 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/50">
        <p className="mb-3 text-center text-[11px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          Try a demo account
        </p>
        <div className="grid grid-cols-2 gap-2">
          {DEMO_ACCOUNTS.map((a) => (
            <button
              key={a.name}
              onClick={() => void doLogin(a.name, a.password)}
              disabled={submitting}
              className="group flex items-center gap-2.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-left transition-all hover:border-indigo-300 hover:shadow-md hover:shadow-indigo-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-indigo-700 dark:hover:shadow-indigo-950"
            >
              <Avatar name={a.name} size="sm" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-semibold">
                  {a.name}
                </span>
                <RoleBadge role={a.role} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
