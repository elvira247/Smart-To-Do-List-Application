"use client";

import { CheckCircle2, Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/context/toast-context";
import { deleteTask, getTask, toggleTask } from "@/services/task-service";
import type { Task } from "@/types";
import { formatDateTime } from "@/utils/date";

export default function TaskDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getTask(params.id).then((item) => {
      setTask(item);
      setLoading(false);
    });
  }, [params.id]);

  async function handleDelete() {
    if (!task) return;
    await deleteTask(task.id);
    showToast("Task deleted.", "success");
    router.push("/tasks");
  }

  if (loading) return <LoadingState label="Loading task..." />;
  if (!task) return <PageHeader title="Task not found" description="This task may have been deleted." />;

  return (
    <>
      <PageHeader
        actions={
          <>
            <Link href={`/tasks/${task.id}/edit`}>
              <Button variant="secondary">
                <Pencil className="h-4 w-4" />
                Edit
              </Button>
            </Link>
            <Button onClick={() => toggleTask(task)} variant="secondary">
              <CheckCircle2 className="h-4 w-4" />
              {task.completed ? "Reopen" : "Complete"}
            </Button>
            <Button onClick={handleDelete} variant="danger">
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </>
        }
        description="Full task information, status, deadline, and priority."
        eyebrow="Task details"
        title={task.title}
      />
      <section className="grid gap-4 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 md:grid-cols-2">
        <Detail label="Description" value={task.description || "No description"} />
        <Detail label="Status" value={task.status} />
        <Detail label="Priority" value={task.priority} />
        <Detail label="Category" value={task.categoryName ?? task.categoryId} />
        <Detail label="Deadline" value={formatDateTime(task.dueDate)} />
        <Detail label="Reminder" value={formatDateTime(task.reminderDate)} />
        <Detail label="Created" value={task.createdAt ? formatDateTime(task.createdAt.toDate().toISOString()) : "Unknown"} />
        <Detail label="Updated" value={task.updatedAt ? formatDateTime(task.updatedAt.toDate().toISOString()) : "Unknown"} />
      </section>
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
      <p className="text-xs font-black uppercase tracking-normal text-slate-500">{label}</p>
      <p className="mt-2 font-semibold">{value}</p>
    </div>
  );
}
