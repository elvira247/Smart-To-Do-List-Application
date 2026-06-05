"use client";

import { Check, Sparkles, Trash2, Wand2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/field";
import { useToast } from "@/context/toast-context";
import { createTask } from "@/services/task-service";
import type { Category, Priority, Task } from "@/types";
import { toDateTimeInputValue } from "@/utils/date";
import { priorities } from "@/utils/tasks";

type Suggestion = {
  id: string;
  title: string;
  description: string;
  categoryName: string;
  categoryId: string;
  priority: Priority;
  dueDate: string;
  reason: string;
};

export function AiDailySuggestions({
  userId,
  tasks,
  categories
}: {
  userId?: string;
  tasks: Task[];
  categories: Category[];
}) {
  const { showToast } = useToast();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);

  const taskHistory = useMemo(
    () =>
      tasks.slice(0, 80).map((task) => ({
        title: task.title,
        description: task.description,
        categoryName: task.categoryName ?? task.categoryId,
        priority: task.priority,
        dueDate: task.dueDate,
        completed: task.completed,
        status: task.status
      })),
    [tasks]
  );

  async function generateSuggestions() {
    setLoading(true);

    try {
      const response = await fetch("/api/ai/daily-task-suggestions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tasks: taskHistory,
          categories: categories.map((category) => ({ name: category.name }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.code === "OPENAI_NOT_CONFIGURED") {
          setSuggestions(buildLocalSuggestions(tasks, categories));
          showToast("OpenAI key is not configured, so local smart suggestions were generated instead.", "info");
          return;
        }

        throw new Error(data.error ?? "Could not generate suggestions.");
      }

      setSuggestions(
        data.suggestions.map((suggestion: Omit<Suggestion, "id" | "categoryId">, index: number) => {
          const category = findCategory(categories, suggestion.categoryName);
          return {
            ...suggestion,
            id: `${Date.now()}-${index}`,
            categoryId: category?.id ?? categories[0]?.id ?? "",
            categoryName: category?.name ?? categories[0]?.name ?? suggestion.categoryName,
            dueDate: suggestion.dueDate || toDateTimeInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000))
          };
        })
      );
      showToast("Daily suggestions generated.", "success");
    } catch (error) {
      showToast(error instanceof Error ? error.message : "Could not generate suggestions.", "error");
    } finally {
      setLoading(false);
    }
  }

  async function addSuggestion(suggestion: Suggestion) {
    if (!userId) return;

    try {
      await createTask(userId, {
        title: suggestion.title,
        description: suggestion.description,
        categoryId: suggestion.categoryId,
        priority: suggestion.priority,
        dueDate: suggestion.dueDate,
        reminderDate: ""
      });
      setSuggestions((current) => current.filter((item) => item.id !== suggestion.id));
      showToast("Suggested task added to Firestore.", "success");
    } catch {
      showToast("Could not add suggested task.", "error");
    }
  }

  function updateSuggestion(id: string, updates: Partial<Suggestion>) {
    setSuggestions((current) =>
      current.map((suggestion) => (suggestion.id === id ? { ...suggestion, ...updates } : suggestion))
    );
  }

  return (
    <section className="mt-6 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-black uppercase tracking-normal text-teal-600 dark:text-teal-300">
            <Sparkles className="h-4 w-4" />
            AI planner
          </p>
          <h2 className="text-xl font-black text-slate-950 dark:text-white">Daily AI suggestions</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">
            Generate a daily plan from your task history, then add or dismiss each suggestion.
          </p>
        </div>
        <Button disabled={loading || !userId || categories.length === 0} onClick={generateSuggestions} type="button">
          <Wand2 className="h-4 w-4" />
          {loading ? "Generating..." : suggestions.length ? "Regenerate" : "Suggest tasks"}
        </Button>
      </div>

      <div className="mt-5 grid gap-3">
        {suggestions.map((suggestion) => (
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-950" key={suggestion.id}>
            <div className="grid gap-3 lg:grid-cols-[1fr_180px_150px]">
              <Field label="Suggested task">
                <TextInput
                  value={suggestion.title}
                  onChange={(event) => updateSuggestion(suggestion.id, { title: event.target.value })}
                />
              </Field>
              <Field label="Category">
                <SelectInput
                  value={suggestion.categoryId}
                  onChange={(event) => {
                    const category = categories.find((item) => item.id === event.target.value);
                    updateSuggestion(suggestion.id, {
                      categoryId: event.target.value,
                      categoryName: category?.name ?? suggestion.categoryName
                    });
                  }}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </SelectInput>
              </Field>
              <Field label="Priority">
                <SelectInput
                  value={suggestion.priority}
                  onChange={(event) => updateSuggestion(suggestion.id, { priority: event.target.value as Priority })}
                >
                  {priorities.map((priority) => (
                    <option key={priority}>{priority}</option>
                  ))}
                </SelectInput>
              </Field>
            </div>

            <div className="mt-3 grid gap-3 lg:grid-cols-[1fr_220px]">
              <Field label="Description">
                <TextArea
                  rows={3}
                  value={suggestion.description}
                  onChange={(event) => updateSuggestion(suggestion.id, { description: event.target.value })}
                />
              </Field>
              <Field label="Due date">
                <TextInput
                  type="datetime-local"
                  value={suggestion.dueDate}
                  onChange={(event) => updateSuggestion(suggestion.id, { dueDate: event.target.value })}
                />
              </Field>
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs font-semibold leading-5 text-slate-500 dark:text-slate-400">{suggestion.reason}</p>
              <div className="flex gap-2">
                <Button onClick={() => addSuggestion(suggestion)} type="button">
                  <Check className="h-4 w-4" />
                  Add
                </Button>
                <Button
                  onClick={() => setSuggestions((current) => current.filter((item) => item.id !== suggestion.id))}
                  type="button"
                  variant="danger"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </article>
        ))}

        {suggestions.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-sm font-semibold text-slate-500 dark:bg-slate-800">
            No suggestions yet. Generate a daily plan after your task history has loaded.
          </p>
        ) : null}
      </div>
    </section>
  );
}

function findCategory(categories: Category[], categoryName: string) {
  return categories.find((category) => category.name.toLowerCase() === categoryName.toLowerCase());
}

function buildLocalSuggestions(tasks: Task[], categories: Category[]): Suggestion[] {
  const defaultCategory = categories[0];
  const now = Date.now();
  const incompleteTasks = tasks.filter((task) => !task.completed);
  const overdueTasks = incompleteTasks
    .filter((task) => task.dueDate && new Date(task.dueDate).getTime() < now)
    .slice(0, 2);
  const highPriorityTasks = incompleteTasks
    .filter((task) => task.priority === "High")
    .filter((task) => !overdueTasks.some((overdueTask) => overdueTask.id === task.id))
    .slice(0, 2);

  const sourceTasks = [...overdueTasks, ...highPriorityTasks].slice(0, 4);
  const suggestions = sourceTasks.map((task, index) => ({
    id: `local-${Date.now()}-${index}`,
    title: task.title.startsWith("Finish") ? task.title : `Finish ${task.title}`,
    description:
      task.description ||
      "Break this task into a clear next action and complete the most important part today.",
    categoryName: task.categoryName ?? defaultCategory?.name ?? "Personal",
    categoryId: task.categoryId || defaultCategory?.id || "",
    priority: task.priority,
    dueDate: task.dueDate || toDateTimeInputValue(new Date(now + (index + 1) * 60 * 60 * 1000)),
    reason:
      task.dueDate && new Date(task.dueDate).getTime() < now
        ? "This task is overdue, so it should be recovered first."
        : "This task has high priority and belongs near the top of today's plan."
  }));

  while (suggestions.length < 3 && defaultCategory) {
    const index = suggestions.length;
    suggestions.push({
      id: `local-default-${Date.now()}-${index}`,
      title: ["Review today's priorities", "Plan the next work block", "Clear one pending task"][index],
      description: "Use this as a short productivity checkpoint to keep the day organized.",
      categoryName: defaultCategory.name,
      categoryId: defaultCategory.id,
      priority: index === 0 ? "High" : "Medium",
      dueDate: toDateTimeInputValue(new Date(now + (index + 1) * 2 * 60 * 60 * 1000)),
      reason: "This is a local fallback suggestion generated from your workspace structure."
    });
  }

  return suggestions;
}
