import { clsx, type ClassValue } from "clsx";
import type { CSSProperties } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const numberFormatter = new Intl.NumberFormat("fa-IR");
const dateFormatter = new Intl.DateTimeFormat("fa-IR", {
  year: "numeric",
  month: "long",
  day: "numeric",
});
const shortDateFormatter = new Intl.DateTimeFormat("fa-IR", {
  month: "short",
  day: "numeric",
});
const dateTimeFormatter = new Intl.DateTimeFormat("fa-IR", {
  dateStyle: "medium",
  timeStyle: "short",
});
const timeFormatter = new Intl.DateTimeFormat("fa-IR", {
  hour: "2-digit",
  minute: "2-digit",
});
const relativeFormatter = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });

export function faNum(value: number | string | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "—";
  return numberFormatter.format(Number(value));
}

export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return dateFormatter.format(date);
}

export function formatShortDate(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return shortDateFormatter.format(date);
}

export function formatDateTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return dateTimeFormatter.format(date);
}

export function formatTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  return timeFormatter.format(date);
}

function startOfToday(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}

/** Difference in whole calendar days, negative for past dates. */
export function daysUntil(value: string | Date): number {
  const date = typeof value === "string" ? new Date(value) : value;
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  return Math.round((target - startOfToday()) / 86_400_000);
}

export function formatRelativeTime(value: string | Date | null | undefined): string {
  if (!value) return "—";
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "—";
  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return "همین حالا";
  if (abs < 3600) return relativeFormatter.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86_400) return relativeFormatter.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 2_592_000) return relativeFormatter.format(Math.round(diffSeconds / 86_400), "day");
  if (abs < 31_536_000) return relativeFormatter.format(Math.round(diffSeconds / 2_592_000), "month");
  return relativeFormatter.format(Math.round(diffSeconds / 31_536_000), "year");
}

export interface DeadlineInfo {
  label: string;
  tone: "normal" | "soon" | "overdue" | "muted";
}

export function describeDeadline(value: string | null | undefined, muted = false): DeadlineInfo {
  if (!value) return { label: "بدون مهلت", tone: "muted" };
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return { label: "بدون مهلت", tone: "muted" };
  const days = daysUntil(date);
  if (muted) return { label: formatShortDate(date), tone: "muted" };
  if (days < 0) return { label: `${faNum(Math.abs(days))} روز گذشته`, tone: "overdue" };
  if (days === 0) return { label: `امروز، ${formatTime(date)}`, tone: "soon" };
  if (days === 1) return { label: "فردا", tone: "soon" };
  if (days <= 4) return { label: `${faNum(days)} روز مانده`, tone: "soon" };
  return { label: formatShortDate(date), tone: "normal" };
}

export function fullName(person: { firstName: string; lastName: string }): string {
  return `${person.firstName} ${person.lastName}`.trim();
}

export function initials(person: { firstName: string; lastName: string }): string {
  return `${person.firstName.charAt(0)}${person.lastName.charAt(0)}`;
}

const avatarHues = [258, 174, 38, 204, 330, 96, 12, 280];

export function avatarStyle(seed: string): CSSProperties {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  const hue = avatarHues[hash % avatarHues.length] ?? 258;
  return {
    background: `linear-gradient(145deg, hsl(${hue} 72% 58% / 0.9), hsl(${(hue + 28) % 360} 70% 44% / 0.75))`,
    color: "#fff",
  };
}

/** Server dates have no offset; keep the local wall-clock value for datetime-local. */
export function toDateTimeInput(value: string | null | undefined): string {
  if (!value) return "";
  return value.slice(0, 16);
}

/** Send a local wall-clock value back, matching DateTime.Now on the server. */
export function fromDateTimeInput(value: string): string {
  return value.length === 16 ? `${value}:00` : value;
}

export function percent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(100, Math.max(0, Math.round(value)));
}

export function clampPage(value: number): number {
  return Number.isFinite(value) && value > 0 ? Math.floor(value) : 1;
}

export function isTaskOverdue(deadline: string, status: number): boolean {
  return status === 0 && new Date(deadline).getTime() < Date.now();
}

export function truncate(value: string, length = 80): string {
  return value.length > length ? `${value.slice(0, length)}…` : value;
}

export function deadlineClass(tone: DeadlineInfo["tone"]): string {
  if (tone === "overdue") return "text-danger";
  if (tone === "soon") return "text-warning";
  if (tone === "muted") return "text-faint";
  return "text-muted";
}

function padTime(value: number): string {
  return String(value).padStart(2, "0");
}

/** Local wall-clock value for datetime-local, defaulting to tomorrow at 18:00. */
export function defaultDeadlineInput(): string {
  const date = new Date(Date.now() + 86_400_000);
  date.setHours(18, 0, 0, 0);
  return `${date.getFullYear()}-${padTime(date.getMonth() + 1)}-${padTime(date.getDate())}T${padTime(date.getHours())}:${padTime(date.getMinutes())}`;
}

export function nowDateTimeInput(): string {
  const date = new Date();
  return `${date.getFullYear()}-${padTime(date.getMonth() + 1)}-${padTime(date.getDate())}T${padTime(date.getHours())}:${padTime(date.getMinutes())}`;
}

export async function copyText(value: string): Promise<void> {
  await navigator.clipboard.writeText(value);
}

/** In-app path only; rejects protocol-relative URLs like `//evil.com`. */
export function safeAppPath(from: unknown): string {
  if (typeof from !== "string") return "/";
  if (!from.startsWith("/") || from.startsWith("//") || from.startsWith("/\\")) return "/";
  if (from.includes("://")) return "/";
  return from;
}

export function describeUserAgent(userAgent: string): string {
  const value = userAgent.trim();
  if (!value) return "دستگاه ناشناس";
  const browser = /Edg\//.test(value)
    ? "Edge"
    : /Chrome\//.test(value)
      ? "Chrome"
      : /Firefox\//.test(value)
        ? "Firefox"
        : /Safari\//.test(value)
          ? "Safari"
          : null;
  const os = /Windows/.test(value)
    ? "ویندوز"
    : /Mac OS X|Macintosh/.test(value)
      ? "مک"
      : /Android/.test(value)
        ? "اندروید"
        : /iPhone|iPad|iOS/.test(value)
          ? "آی‌او‌اس"
          : /Linux/.test(value)
            ? "لینوکس"
            : null;
  if (browser && os) return `${browser} · ${os}`;
  if (browser) return browser;
  if (os) return os;
  return value.length > 48 ? `${value.slice(0, 48)}…` : value;
}
