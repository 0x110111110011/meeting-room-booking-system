"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2, UserPlus } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { Role, User } from "@/lib/types";
import { RequireAuth } from "@/components/require-auth";
import { ErrorAlert, SuccessAlert } from "@/components/alert";
import { RoleBadge } from "@/components/role-badge";
import { Avatar } from "@/components/avatar";
import { CardListSkeleton } from "@/components/skeleton";

const ROLES: Role[] = ["USER", "OWNER", "ADMIN"];

const inputCls =
  "rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm transition-shadow focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-indigo-600 dark:focus:ring-indigo-950";

function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("USER");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    return api<User[]>("/users")
      .then((data) => setUsers(data))
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Failed to load users"),
      )
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  function clearAlerts() {
    setError(null);
    setSuccess(null);
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    clearAlerts();

    if (!name.trim() && !password) {
      setError("Please enter a name and password for the new user.");
      return;
    }
    if (!name.trim()) {
      setError("Please enter a name for the new user.");
      return;
    }
    if (password.length < 6) {
      setError("The password must be at least 6 characters long.");
      return;
    }

    setBusy(true);
    try {
      const created = await api<User>("/users", {
        method: "POST",
        body: { name, password, role },
      });
      setSuccess(`User "${created.name}" created with role ${created.role}.`);
      setName("");
      setPassword("");
      setRole("USER");
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to create user");
    } finally {
      setBusy(false);
    }
  }

  async function changeRole(u: User, newRole: Role) {
    clearAlerts();
    try {
      await api(`/users/${u.id}/role`, {
        method: "PATCH",
        body: { role: newRole },
      });
      setSuccess(`"${u.name}" is now ${newRole}.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to change role");
      await load();
    }
  }

  async function deleteUser(u: User) {
    if (
      !confirm(
        `Delete "${u.name}"? All of their bookings will be deleted too.`,
      )
    ) {
      return;
    }
    clearAlerts();
    try {
      await api(`/users/${u.id}`, { method: "DELETE" });
      setSuccess(`"${u.name}" and all their bookings were deleted.`);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to delete user");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Create accounts, assign roles, remove people. Deleting a user also
          deletes their bookings.
        </p>
      </div>

      <ErrorAlert message={error} />
      <SuccessAlert message={success} />

      <form
        onSubmit={createUser}
        noValidate
        className="rounded-2xl border border-zinc-200/70 bg-white/80 p-5 shadow-sm backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-900/70"
      >
        <p className="mb-4 flex items-center gap-2 text-sm font-semibold">
          <UserPlus className="h-4 w-4 text-indigo-500 dark:text-indigo-400" />
          New user
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className={inputCls}
              placeholder="name"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Password (min 6)
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className={inputCls}
              placeholder="••••••"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              className={inputCls}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/25 transition-all hover:shadow-lg hover:brightness-110 disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create user"}
          </button>
        </div>
      </form>

      {loading ? (
        <CardListSkeleton rows={4} />
      ) : (
        <div className="space-y-2">
          {users.map((u) => {
          const isSelf = u.id === me!.id;
          return (
            <div
              key={u.id}
              className={`flex items-center gap-4 rounded-2xl border bg-white/80 p-4 shadow-sm backdrop-blur transition-shadow hover:shadow-md dark:bg-zinc-900/70 ${
                isSelf
                  ? "border-indigo-200 ring-1 ring-indigo-100 dark:border-indigo-800 dark:ring-indigo-950"
                  : "border-zinc-200/70 dark:border-zinc-800/70"
              }`}
            >
              <Avatar name={u.name} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold">
                  {u.name}
                  {isSelf && (
                    <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                      you
                    </span>
                  )}
                </p>
                <p className="text-xs text-zinc-400 dark:text-zinc-500">
                  #{u.id}
                </p>
              </div>
              {isSelf ? (
                <RoleBadge role={u.role} />
              ) : (
                <select
                  value={u.role}
                  onChange={(e) => void changeRole(u, e.target.value as Role)}
                  className="rounded-xl border border-zinc-200 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-indigo-600 dark:focus:ring-indigo-950"
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              )}
              {!isSelf && (
                <button
                  onClick={() => void deleteUser(u)}
                  title="Delete user"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-zinc-300 transition-colors hover:bg-rose-50 hover:text-rose-500 dark:text-zinc-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          );
          })}
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["ADMIN"]}>
      <UsersPage />
    </RequireAuth>
  );
}
