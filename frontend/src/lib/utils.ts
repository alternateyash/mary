import { format } from "date-fns";

export function formatGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function formatDate(date: string | Date = new Date()) {
  return format(new Date(date), "EEEE, MMM do");
}
