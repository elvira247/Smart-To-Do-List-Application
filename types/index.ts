import type { Timestamp } from "firebase/firestore";

export type Priority = "High" | "Medium" | "Low";
export type TaskStatus = "Pending" | "Completed";
export type NotificationStatus = "Upcoming" | "Missed" | "Sent" | "Read";
export type ThemeMode = "light" | "dark";

export type AppUser = {
  uid: string;
  fullName: string;
  email: string;
  profileImage: string;
  createdAt: Timestamp | null;
};

export type Task = {
  id: string;
  userId: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName?: string;
  priority: Priority;
  dueDate: string;
  reminderDate: string;
  completed: boolean;
  status: TaskStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
};

export type Category = {
  id: string;
  userId: string;
  name: string;
  createdAt: Timestamp | null;
};

export type AppNotification = {
  id: string;
  userId: string;
  taskId: string;
  title: string;
  message: string;
  read: boolean;
  status: NotificationStatus;
  createdAt: Timestamp | null;
};

export type TaskFilters = {
  search: string;
  categoryId: string;
  priority: Priority | "All";
  status: TaskStatus | "All";
  dateRange: "All" | "Today" | "Upcoming" | "Overdue";
  sortBy: "Smart" | "Due date" | "Priority" | "Created";
};

export type TaskStats = {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  dueToday: number;
  upcoming: number;
  completionRate: number;
  productivityScore: number;
};
