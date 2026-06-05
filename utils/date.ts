import type { Task } from "@/types";

const dayMs = 24 * 60 * 60 * 1000;

export function startOfToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

export function isToday(value: string) {
  if (!value) return false;
  const date = new Date(value);
  const today = startOfToday();
  const tomorrow = new Date(today.getTime() + dayMs);
  return date >= today && date < tomorrow;
}

export function isOverdue(task: Task) {
  return !task.completed && Boolean(task.dueDate) && new Date(task.dueDate) < new Date();
}

export function isUpcoming(task: Task) {
  if (!task.dueDate || task.completed) return false;
  const dueDate = new Date(task.dueDate);
  const today = startOfToday();
  return dueDate >= new Date(today.getTime() + dayMs);
}

export function isReminderDue(task: Task) {
  return (
    !task.completed &&
    Boolean(task.reminderDate) &&
    new Date(task.reminderDate).getTime() <= Date.now()
  );
}

export function formatDateTime(value: string) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

export function toDateTimeInputValue(date = new Date()) {
  const offset = date.getTimezoneOffset() * 60000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}
