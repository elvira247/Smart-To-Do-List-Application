import type { Timestamp } from "firebase/firestore";

export const categories = ["Work", "School", "Personal", "Home", "Health"] as const;
export const priorities = ["High", "Medium", "Low"] as const;
export const statuses = ["All", "Active", "Completed"] as const;

export type Category = (typeof categories)[number];
export type Priority = (typeof priorities)[number];
export type StatusFilter = (typeof statuses)[number];

export type Task = {
  id: string;
  title: string;
  notes: string;
  category: Category;
  priority: Priority;
  dueDate: string;
  completed: boolean;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type TaskFormState = {
  title: string;
  notes: string;
  category: Category;
  priority: Priority;
  dueDate: string;
};

export const emptyTaskForm: TaskFormState = {
  title: "",
  notes: "",
  category: "Personal",
  priority: "Medium",
  dueDate: ""
};

export function isCategory(value: unknown): value is Category {
  return categories.includes(value as Category);
}

export function isPriority(value: unknown): value is Priority {
  return priorities.includes(value as Priority);
}

export function getTaskValidationError(form: TaskFormState) {
  if (!form.title.trim()) return "Task title is required.";
  if (form.title.trim().length < 3) return "Task title must be at least 3 characters.";
  if (!form.dueDate) return "Choose a due date.";
  if (Number.isNaN(new Date(form.dueDate).getTime())) return "Choose a valid due date.";
  return null;
}

export function isTaskDueSoon(task: Task) {
  if (task.completed || !task.dueDate) return false;

  const dueTime = new Date(task.dueDate).getTime();
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  return dueTime >= now && dueTime <= now + day;
}

export function isTaskOverdue(task: Task) {
  if (task.completed || !task.dueDate) return false;
  return new Date(task.dueDate).getTime() < Date.now();
}
