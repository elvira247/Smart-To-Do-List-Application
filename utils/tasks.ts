import type { Priority, Task, TaskFilters, TaskStats } from "@/types";
import { isOverdue, isToday, isUpcoming } from "@/utils/date";

export const priorities: Priority[] = ["High", "Medium", "Low"];

export const priorityWeight: Record<Priority, number> = {
  High: 1,
  Medium: 2,
  Low: 3,
};

export function getTaskStats(tasks: Task[]): TaskStats {
  const completed = tasks.filter((task) => task.completed).length;
  const total = tasks.length;
  const pending = total - completed;
  const overdue = tasks.filter(isOverdue).length;
  const dueToday = tasks.filter(
    (task) => !task.completed && isToday(task.dueDate),
  ).length;
  const upcoming = tasks.filter(isUpcoming).length;
  const completionRate = total ? Math.round((completed / total) * 100) : 0;
  const productivityScore = Math.max(
    0,
    completionRate - overdue * 5 + dueToday * 2,
  );

  return {
    total,
    completed,
    pending,
    overdue,
    dueToday,
    upcoming,
    completionRate,
    productivityScore: Math.min(100, productivityScore),
  };
}

export function filterAndSortTasks(tasks: Task[], filters: TaskFilters) {
  const search = filters.search.trim().toLowerCase();

  return tasks
    .filter((task) => {
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search);
      const matchesCategory =
        filters.categoryId === "All" || task.categoryId === filters.categoryId;
      const matchesPriority =
        filters.priority === "All" || task.priority === filters.priority;
      const matchesStatus =
        filters.status === "All" || task.status === filters.status;
      const matchesDate =
        filters.dateRange === "All" ||
        (filters.dateRange === "Today" && isToday(task.dueDate)) ||
        (filters.dateRange === "Upcoming" && isUpcoming(task)) ||
        (filters.dateRange === "Overdue" && isOverdue(task));

      return (
        matchesSearch &&
        matchesCategory &&
        matchesPriority &&
        matchesStatus &&
        matchesDate
      );
    })
    .sort((first, second) => {
      if (filters.sortBy === "Created") {
        return (
          (second.createdAt?.toMillis() ?? 0) -
          (first.createdAt?.toMillis() ?? 0)
        );
      }

      if (filters.sortBy === "Priority") {
        return priorityWeight[first.priority] - priorityWeight[second.priority];
      }

      if (filters.sortBy === "Due date") {
        return (
          new Date(first.dueDate).getTime() - new Date(second.dueDate).getTime()
        );
      }

      if (first.completed !== second.completed) return first.completed ? 1 : -1;
      if (isOverdue(first) !== isOverdue(second))
        return isOverdue(first) ? -1 : 1;
      if (priorityWeight[first.priority] !== priorityWeight[second.priority]) {
        return priorityWeight[first.priority] - priorityWeight[second.priority];
      }
      return (
        new Date(first.dueDate).getTime() - new Date(second.dueDate).getTime()
      );
    });
}
