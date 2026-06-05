"use client";

import { useEffect, useMemo, useState } from "react";
import { subscribeTasks } from "@/services/task-service";
import type { Category, Task, TaskFilters } from "@/types";
import { filterAndSortTasks, getTaskStats } from "@/utils/tasks";

export const defaultTaskFilters: TaskFilters = {
  search: "",
  categoryId: "All",
  priority: "All",
  status: "All",
  dateRange: "All",
  sortBy: "Smart"
};

export function useTasks(userId?: string, categories: Category[] = [], filters = defaultTaskFilters) {
  const [rawTasks, setRawTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setRawTasks([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let unsubscribe: () => void = () => undefined;
    const loadingFallback = window.setTimeout(() => setLoading(false), 1500);

    try {
      unsubscribe = subscribeTasks(
        userId,
        (items) => {
          setRawTasks(items);
          setLoading(false);
        },
        () => {
          setRawTasks([]);
          setLoading(false);
        }
      );
    } catch {
      setRawTasks([]);
      setLoading(false);
    }

    return () => {
      window.clearTimeout(loadingFallback);
      unsubscribe();
    };
  }, [userId]);

  const tasks = useMemo(
    () =>
      rawTasks.map((task) => ({
        ...task,
        categoryName: categories.find((category) => category.id === task.categoryId)?.name
      })),
    [categories, rawTasks]
  );

  const filteredTasks = useMemo(() => filterAndSortTasks(tasks, filters), [filters, tasks]);
  const stats = useMemo(() => getTaskStats(tasks), [tasks]);

  return { tasks, filteredTasks, stats, loading };
}
