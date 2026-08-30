import { clsx, type ClassValue } from 'clsx';
import { format, parseISO } from 'date-fns';

/** Merges conditional class names — a thin wrapper so call sites don't need their own clsx import. */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}

/** "2026-08-24" + "22:15" -> "Aug 24, 2026 · 22:15". */
export function formatObservationDateTime(date: string, time: string): string {
  return format(parseISO(`${date}T${time}`), "MMM d, yyyy '·' HH:mm");
}

/** Short relative timestamp for comments, e.g. "2h ago", "3d ago". */
export function formatRelativeShort(iso: string): string {
  const diffMs = Date.now() - parseISO(iso).getTime();
  const diffMin = Math.round(diffMs / 60_000);
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.round(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.round(diffHr / 24)}d ago`;
}

/** Initials for a fallback avatar, e.g. "Mara Ellison" -> "ME". */
export function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/);
  return parts
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}
