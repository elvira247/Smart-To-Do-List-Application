"use client";

import { AlertTriangle, CalendarDays, CheckCircle2, Clock, Plus } from "lucide-react";
import Link from "next/link";
import { AiDailySuggestions } from "@/components/dashboard/ai-daily-suggestions";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { TaskCard } from "@/components/tasks/task-card";
import { LinkButton } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { useTasks } from "@/hooks/use-tasks";
import { deleteTask, toggleTask } from "@/services/task-service";
import { isOverdue, isToday, isUpcoming } from "@/utils/date";

export default function DashboardPage() {
  const { firebaseUser, profile } = useAuth();
  const { categories } = useCategories(firebaseUser?.uid);
  const { tasks, stats, loading } = useTasks(firebaseUser?.uid, categories);

  if (loading) return <LoadingState label="Loading dashboard..." />;

  const todayTasks = tasks.filter((task) => isToday(task.dueDate) && !task.completed).slice(0, 4);
  const upcomingTasks = tasks.filter(isUpcoming).slice(0, 4);
  const overdueTasks = tasks.filter(isOverdue).slice(0, 4);
  const importantTasks = tasks.filter((task) => !task.completed && task.priority === "High").slice(0, 3);

  return (
    <>
      <PageHeader
        actions={
          <LinkButton href="/tasks/new">
            <Plus className="h-4 w-4" />
            Quick add task
          </LinkButton>
        }
        description="Track deadlines, focus on urgent work, and measure your progress."
        eyebrow="Dashboard"
        title={`Welcome, ${profile?.fullName ?? "Smart User"}`}
      />

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard helper="Current task list" icon={Clock} label="Pending" value={stats.pending} />
        <StatCard helper={`${stats.completionRate}% completion rate`} icon={CheckCircle2} label="Completed" value={stats.completed} />
        <StatCard helper="Needs attention" icon={AlertTriangle} label="Overdue" value={stats.overdue} />
        <StatCard helper="Overall productivity" icon={CalendarDays} label="Score" value={`${stats.productivityScore}%`} />
      </section>

      <AiDailySuggestions categories={categories} tasks={tasks} userId={firebaseUser?.uid} />

      <section className="mt-6 grid gap-5 xl:grid-cols-3">
        <TaskColumn title="Today's tasks" tasks={todayTasks} />
        <TaskColumn title="Upcoming tasks" tasks={upcomingTasks} />
        <TaskColumn title="Overdue tasks" tasks={overdueTasks} />
      </section>

      <section className="mt-6 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-black">Important pending tasks</h2>
          <Link className="text-sm font-bold text-teal-600" href="/tasks">View all</Link>
        </div>
        <div className="grid gap-3">
          {importantTasks.map((task) => (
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
          {importantTasks.length === 0 ? (
            <EmptyState description="High-priority tasks will appear here automatically." title="No urgent work right now" />
          ) : null}
        </div>
      </section>
    </>
  );
}

function TaskColumn({ title, tasks }: { title: string; tasks: ReturnType<typeof useTasks>["tasks"] }) {
  return (
    <section className="rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
      <h2 className="mb-4 font-black">{title}</h2>
      <div className="grid gap-3">
        {tasks.map((task) => (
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
        {tasks.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-sm font-semibold text-slate-500 dark:bg-slate-800">No tasks in this section.</p>
        ) : null}
      </div>
    </section>
  );
}
