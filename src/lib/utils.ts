import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
/** Prices are stored as integer cents to avoid floating point errors. */
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
/** Date + time in 12-hour format, e.g. "7 Nov 2026, 6:21 PM". */
export const fmtDate = (iso: string) => format(new Date(iso), "d MMM yyyy, h:mm a");
/** Slot choices for checkout: today's remaining slots, then tomorrow's. value = ISO string. */
export function slotOptions(now: Date = new Date(), hours: readonly number[] = [17, 18, 19, 20], leadMs = 30 * 60 * 1000) {
  const out: { value: string; label: string; day: "Today" | "Tomorrow"; time: string }[] = [];
  for (const offset of [0, 1]) {
    for (const h of hours) {
      const d = new Date(now);
      d.setDate(d.getDate() + offset);
      d.setHours(h, 0, 0, 0);
      if (d.getTime() - now.getTime() < leadMs) continue;
      const day = offset === 0 ? "Today" : "Tomorrow";
      const time = format(d, "h:mm a");
      out.push({ value: d.toISOString(), label: `${day}, ${time}`, day, time });
    }
  }
  return out;
}
/** Time only in 12-hour format, e.g. "6:21:05 PM". */
export const fmtTime = (iso: string) => format(new Date(iso), "h:mm:ss a");
export const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
