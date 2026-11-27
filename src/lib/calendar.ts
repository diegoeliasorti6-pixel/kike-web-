import { addDays, format, parseISO, startOfWeek } from "date-fns";

export const WEEKDAYS = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"] as const;

export function weekDays(day: string): string[] {
  const monday = startOfWeek(parseISO(day), { weekStartsOn: 1 });
  return WEEKDAYS.map((_, index) => format(addDays(monday, index), "yyyy-MM-dd"));
}

export function madridToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("year")}-${value("month")}-${value("day")}`;
}