import type { CountdownSnapshot, CountdownStatus } from "../types/countdown";

export const DEFAULT_TITLE = "Sanjeev";
export const MAX_TITLE_LENGTH = 30;

const IST_OFFSET_MS = 330 * 60 * 1000;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const HORIZON_START_MS = Date.parse("2026-06-16T00:00:00+05:30");
export const HORIZON_END_MS = Date.parse("2031-06-16T00:00:00+05:30");

const TOTAL_HORIZON_MS = HORIZON_END_MS - HORIZON_START_MS;
const TOTAL_HORIZON_DAYS = Math.round(TOTAL_HORIZON_MS / MS_PER_DAY);

interface CalendarParts {
  readonly year: number;
  readonly month: number; // 1-12
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
}

function toIstParts(epochMs: number): CalendarParts {
  const shifted = new Date(epochMs + IST_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
  };
}

function daysInCalendarMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/**
 * Exact calendar-anchored decomposition in IST (UTC+05:30).
 * Avoids floating-point 365.25/30.4375 drift around month boundaries and leap years.
 */
export function computeCountdown(nowMs: number = Date.now()): CountdownSnapshot {
  const flooredNowMs = Math.floor(nowMs / 1000) * 1000;

  let status: CountdownStatus = "active";
  let targetMs = HORIZON_END_MS;

  if (flooredNowMs < HORIZON_START_MS) {
    status = "pre";
    targetMs = HORIZON_START_MS;
  } else if (flooredNowMs >= HORIZON_END_MS) {
    status = "done";
  }

  if (status === "done") {
    return {
      years: 0,
      months: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      status,
      progressPercent: 100,
      elapsedDays: TOTAL_HORIZON_DAYS,
      totalDays: TOTAL_HORIZON_DAYS,
    };
  }

  const startParts = toIstParts(flooredNowMs);
  const targetParts = toIstParts(targetMs);

  let years = targetParts.year - startParts.year;
  let months = targetParts.month - startParts.month;
  let days = targetParts.day - startParts.day;
  let hours = targetParts.hour - startParts.hour;
  let minutes = targetParts.minute - startParts.minute;
  let seconds = targetParts.second - startParts.second;

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonth = targetParts.month === 1 ? 12 : targetParts.month - 1;
    const prevYear =
      targetParts.month === 1 ? targetParts.year - 1 : targetParts.year;
    days += daysInCalendarMonth(prevYear, prevMonth);
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }

  const elapsedMs = Math.max(0, flooredNowMs - HORIZON_START_MS);
  const progressPercent =
    status === "pre"
      ? 0
      : Math.max(0, Math.min(100, (elapsedMs / TOTAL_HORIZON_MS) * 100));

  const elapsedDays =
    status === "pre"
      ? 0
      : Math.min(TOTAL_HORIZON_DAYS, Math.floor(elapsedMs / MS_PER_DAY) + 1);

  return {
    years: Math.max(0, years),
    months: Math.max(0, months),
    days: Math.max(0, days),
    hours: Math.max(0, hours),
    minutes: Math.max(0, minutes),
    seconds: Math.max(0, seconds),
    status,
    progressPercent,
    elapsedDays,
    totalDays: TOTAL_HORIZON_DAYS,
  };
}

export function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

export function formatSavedTime(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return "Saved";
  }
  return `Saved at ${parsed.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })}`;
}
