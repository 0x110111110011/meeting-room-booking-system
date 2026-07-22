"use client";

import { CalendarClock } from "lucide-react";

export function DateTimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  function openPicker(el: HTMLInputElement) {
    try {
      el.showPicker();
    } catch {
      // showPicker needs a user gesture / support; focus is the fallback
      el.focus();
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {label}
      </label>
      <div className="relative">
        <CalendarClock className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-indigo-400" />
        <input
          type="datetime-local"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => openPicker(e.currentTarget)}
          className="cursor-pointer rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm transition-shadow focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-100 dark:border-zinc-700 dark:bg-zinc-900 dark:focus:border-indigo-600 dark:focus:ring-indigo-950 dark:[color-scheme:dark] [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60"
        />
      </div>
    </div>
  );
}
