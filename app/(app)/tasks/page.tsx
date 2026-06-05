"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { TaskCard } from "@/components/tasks/task-card";
import { TaskFiltersBar } from "@/components/tasks/task-filters";
import { LinkButton } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { defaultTaskFilters, useTasks } from "@/hooks/use-tasks";
import { deleteTask, toggleTask } from "@/services/task-service";
import type { TaskFilters } from "@/types";

export default function TasksPage() {
  const { firebaseUser } = useAuth();
  const { categories } = useCategories(firebaseUser?.uid);
  const [filters, setFilters] = useState<TaskFilters>(defaultTaskFilters);
  const { filteredTasks, loading } = useTasks(firebaseUser?.uid, categories, filters);

  if (loading) return <LoadingState label="Loading tasks..." />;

  return (
    <>
      <PageHeader
        actions={
          <LinkButton href="/tasks/new">
            <Plus className="h-4 w-4" />
            Add task
          </LinkButton>
        }
        description="Search, filter, sort, complete, edit, or delete your tasks."
        eyebrow="Task list"
        title="All tasks"
      />
      <TaskFiltersBar categories={categories} filters={filters} onChange={setFilters} />
      <section className="mt-5 grid gap-3">
        {filteredTasks.map((task) => (
          <TaskCard
            key={task.id}
            onDelete={(item) => {
              void deleteTask(item.id);
            }}
            onToggle={(item) => {
              void toggleTask(item);
            }}
            task={task}
          />
        ))}
        {filteredTasks.length === 0 ? (
          <EmptyState description="Try changing filters or create a new task." title="No tasks found" />
        ) : null}
      </section>
    </>
  );
}
