"use client";

import { CalendarClock, CheckCircle2, Circle, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Task } from "@/types";
import { formatDateTime, isOverdue } from "@/utils/date";

export function TaskCard({
  task,
  onToggle,
  onDelete
}: {
  task: Task;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
}) {
  return (
    <article className="rounded-xl border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-950/5 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-slate-950/10 dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex gap-3">
        <button
          aria-label={task.completed ? "Mark task active" : "Mark task completed"}
          className="mt-1 text-teal-600 dark:text-teal-300"
          onClick={() => onToggle(task)}
          type="button"
        >
          {task.completed ? <CheckCircle2 className="h-5 w-5" /> : <Circle className="h-5 w-5" />}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              className={`font-black text-slate-950 hover:text-teal-600 dark:text-white ${
                task.completed ? "text-slate-400 line-through dark:text-slate-500" : ""
              }`}
              href={`/tasks/${task.id}`}
            >
              {task.title}
            </Link>
            <span
              className={`rounded-full px-2 py-1 text-xs font-black ${
                task.priority === "High"
                  ? "bg-red-50 text-red-700"
                  : task.priority === "Medium"
                    ? "bg-amber-50 text-amber-700"
                    : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {task.priority}
            </span>
            {isOverdue(task) ? (
              <span className="rounded-full bg-red-50 px-2 py-1 text-xs font-black text-red-700">Overdue</span>
            ) : null}
          </div>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
            {task.description || "No description added."}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs font-bold text-slate-500">
            <span className="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">
              {task.categoryName ?? "Uncategorized"}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">
              <CalendarClock className="h-3.5 w-3.5" />
              {formatDateTime(task.dueDate)}
            </span>
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
          <Link href={`/tasks/${task.id}/edit`}>
            <Button aria-label="Edit task" variant="secondary">
              <Pencil className="h-4 w-4" />
            </Button>
          </Link>
          <Button aria-label="Delete task" onClick={() => onDelete(task)} variant="danger">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </article>
  );
}
