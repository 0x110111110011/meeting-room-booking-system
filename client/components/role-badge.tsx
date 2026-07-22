import type { Role } from "@/lib/types";

const STYLES: Record<Role, { cls: string; dot: string }> = {
  ADMIN: {
    cls: "bg-violet-50 text-violet-700 ring-violet-200 dark:bg-violet-950/50 dark:text-violet-300 dark:ring-violet-900",
    dot: "bg-violet-500",
  },
  OWNER: {
    cls: "bg-amber-50 text-amber-700 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-900",
    dot: "bg-amber-500",
  },
  USER: {
    cls: "bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-900",
    dot: "bg-sky-500",
  },
};

export function RoleBadge({ role }: { role: Role }) {
  const s = STYLES[role];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ring-1 ${s.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {role.toLowerCase()}
    </span>
  );
}
