"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LoadingState } from "@/components/shared/loading-state";
import { PageHeader } from "@/components/shared/page-header";
import { TaskForm } from "@/components/tasks/task-form";
import { useToast } from "@/context/toast-context";
import { useAuth } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { getTask, updateTask } from "@/services/task-service";
import type { Task } from "@/types";
import type { TaskFormValues } from "@/utils/validation";

export default function EditTaskPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { showToast } = useToast();
  const { firebaseUser } = useAuth();
  const { categories, loading: categoriesLoading } = useCategories(firebaseUser?.uid);
  const [task, setTask] = useState<Task | null>(null);
  const [loadingTask, setLoadingTask] = useState(true);

  useEffect(() => {
    getTask(params.id).then((item) => {
      setTask(item);
      setLoadingTask(false);
    });
  }, [params.id]);

  async function handleSubmit(values: TaskFormValues) {
    await updateTask(params.id, values);
    showToast("Task updated.", "success");
    router.push(`/tasks/${params.id}`);
  }

  if (loadingTask || categoriesLoading) return <LoadingState label="Preparing edit form..." />;
  if (!task) return <PageHeader title="Task not found" description="This task may have been deleted." />;

  return (
    <>
      <PageHeader
        description="Adjust the task details, category, priority, deadline, and reminder."
        eyebrow="Edit"
        title={task.title}
      />
      <TaskForm categories={categories} initialTask={task} onSubmit={handleSubmit} submitLabel="Save changes" />
    </>
  );
}
