import { OPENING_HOURS } from "@/data/site";

export const CAIRO_TIME_ZONE = "Africa/Cairo";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/** Day of week and decimal hour in Cairo, whatever the visitor's own time zone is */
export const cairoClock = (timestamp: number) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: CAIRO_TIME_ZONE,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hourCycle: "h23",
  }).formatToParts(timestamp);
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return {
    day: Math.max(0, WEEKDAYS.indexOf(part("weekday"))),
    hour: Number(part("hour")) + Number(part("minute")) / 60,
  };
};

/** 13 → "1 pm", 26 → "2 am", 24 → "midnight" */
export const formatHour = (hour: number) => {
  const h = hour % 24;
  if (h === 0) return "midnight";
  if (h === 12) return "noon";
  return h < 12 ? `${h} am` : `${h - 12} pm`;
};

export type OpenStatus = { open: true; closesAt: number } | { open: false; opensAt: number; opensToday: boolean };

/** Hours past 24 belong to the night before, so check yesterday's late shift first */
export const openStatus = ({ day, hour }: { day: number; hour: number }): OpenStatus => {
  const today = OPENING_HOURS[day];
  const yesterday = OPENING_HOURS[(day + 6) % 7];
  if (hour < yesterday.close - 24) return { open: true, closesAt: yesterday.close };
  if (hour >= today.open && hour < today.close) return { open: true, closesAt: today.close };
  if (hour < today.open) return { open: false, opensAt: today.open, opensToday: true };
  return { open: false, opensAt: OPENING_HOURS[(day + 1) % 7].open, opensToday: false };
};
