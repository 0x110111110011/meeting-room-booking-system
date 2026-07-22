"use client";

import { useMemo, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { DayPicker } from "react-day-picker";
import { CalendarDays, ChevronDown, Clock } from "lucide-react";
import "react-day-picker/style.css";

function parse(value: string): { date: Date | undefined; time: string } {
  if (!value) return { date: undefined, time: "" };
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return { date: undefined, time: "" };
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return { date: d, time: `${hh}:${mm}` };
}

// Produces the same "YYYY-MM-DDTHH:mm" local format datetime-local used,
// so consumers of value/onChange stay unchanged.
function toLocalValue(date: Date, time: string) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}T${time || "09:00"}`;
}

export function DateTimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const { date, time } = useMemo(() => parse(value), [value]);

  const display = date
    ? date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Pick date & time";

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger asChild>
          <button
            type="button"
            className={`flex w-56 items-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-left text-sm transition-shadow hover:border-indigo-300 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-indigo-700 dark:focus:border-indigo-600 dark:focus:ring-indigo-950 ${
              date ? "" : "text-zinc-400 dark:text-zinc-500"
            }`}
          >
            <CalendarDays className="h-4 w-4 shrink-0 text-indigo-400" />
            <span className="flex-1 truncate">{display}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
          </button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            align="start"
            sideOffset={8}
            className="z-50 rounded-2xl border border-zinc-200 bg-white p-3 shadow-xl shadow-zinc-300/30 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-black/50"
          >
            <DayPicker
              mode="single"
              selected={date}
              defaultMonth={date}
              onSelect={(d) => {
                if (d) onChange(toLocalValue(d, time));
              }}
              showOutsideDays
              className="rdp-themed"
            />
            <div className="mt-1 flex items-center gap-2 border-t border-zinc-100 pt-3 dark:border-zinc-800">
              <Clock className="h-4 w-4 text-indigo-400" />
              <input
                type="time"
                value={time}
                onChange={(e) =>
                  onChange(toLocalValue(date ?? new Date(), e.target.value))
                }
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-indigo-600 dark:focus:ring-indigo-950 dark:[color-scheme:dark]"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="ml-auto rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition-all hover:brightness-110"
              >
                Done
              </button>
            </div>
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
