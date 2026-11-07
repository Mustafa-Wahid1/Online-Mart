import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export const cn = (...i: ClassValue[]) => twMerge(clsx(i));
/** Prices are stored as integer cents to avoid floating point errors. */
export const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;
/** Date + time in 12-hour format, e.g. "7 Nov 2026, 6:21 PM". */
export const fmtDate = (iso: string) => format(new Date(iso), "d MMM yyyy, h:mm a");
/** Time only in 12-hour format, e.g. "6:21:05 PM". */
export const fmtTime = (iso: string) => format(new Date(iso), "h:mm:ss a");
export const mmss = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};
