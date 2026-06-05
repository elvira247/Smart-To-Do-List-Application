"use client";

import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/page-header";
import { LoadingState } from "@/components/shared/loading-state";
import { TaskForm } from "@/components/tasks/task-form";
import { useToast } from "@/context/toast-context";
import { useAuth } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { createTask } from "@/services/task-service";
import type { TaskFormValues } from "@/utils/validation";

export default function NewTaskPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { firebaseUser } = useAuth();
  const { categories, loading } = useCategories(firebaseUser?.uid);

  async function handleSubmit(values: TaskFormValues) {
    if (!firebaseUser) return;
    try {
      await createTask(firebaseUser.uid, values);
      showToast("Task saved to Firestore.", "success");
      router.push("/tasks");
    } catch {
      showToast("Task was not saved. Check Firebase configuration and Firestore rules.", "error");
    }
  }

  if (loading) return <LoadingState label="Preparing task form..." />;

  return (
    <>
      <PageHeader description="Add details, priority, deadline, and reminder information." eyebrow="Create" title="Add task" />
      <TaskForm categories={categories} onSubmit={handleSubmit} submitLabel="Create task" />
    </>
  );
}
