"use client";

import { SelectInput, TextInput } from "@/components/ui/field";
import type { Category, TaskFilters } from "@/types";
import { priorities } from "@/utils/tasks";

export function TaskFiltersBar({
  categories,
  filters,
  onChange
}: {
  categories: Category[];
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}) {
  return (
    <div className="grid gap-3 rounded-xl border border-white/70 bg-white/90 p-4 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 md:grid-cols-2 xl:grid-cols-6">
      <TextInput
        aria-label="Search tasks"
        className="xl:col-span-2"
        onChange={(event) => onChange({ ...filters, search: event.target.value })}
        placeholder="Search tasks..."
        value={filters.search}
      />
      <SelectInput
        aria-label="Category"
        onChange={(event) => onChange({ ...filters, categoryId: event.target.value })}
        value={filters.categoryId}
      >
        <option value="All">All categories</option>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </SelectInput>
      <SelectInput
        aria-label="Priority"
        onChange={(event) => onChange({ ...filters, priority: event.target.value as TaskFilters["priority"] })}
        value={filters.priority}
      >
        <option>All</option>
        {priorities.map((priority) => (
          <option key={priority}>{priority}</option>
        ))}
      </SelectInput>
      <SelectInput
        aria-label="Status"
        onChange={(event) => onChange({ ...filters, status: event.target.value as TaskFilters["status"] })}
        value={filters.status}
      >
        <option>All</option>
        <option>Pending</option>
        <option>Completed</option>
      </SelectInput>
      <SelectInput
        aria-label="Sort tasks"
        onChange={(event) => onChange({ ...filters, sortBy: event.target.value as TaskFilters["sortBy"] })}
        value={filters.sortBy}
      >
        <option>Smart</option>
        <option>Due date</option>
        <option>Priority</option>
        <option>Created</option>
      </SelectInput>
    </div>
  );
}
