"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Save } from "lucide-react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, SelectInput, TextArea, TextInput } from "@/components/ui/field";
import type { Category, Task } from "@/types";
import { toDateTimeInputValue } from "@/utils/date";
import { priorities } from "@/utils/tasks";
import { taskSchema, type TaskFormValues } from "@/utils/validation";

export function TaskForm({
  categories,
  initialTask,
  onSubmit,
  submitLabel = "Save task"
}: {
  categories: Category[];
  initialTask?: Task | null;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  submitLabel?: string;
}) {
  const defaultCategory = initialTask?.categoryId ?? categories[0]?.id ?? "";
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: initialTask?.title ?? "",
      description: initialTask?.description ?? "",
      categoryId: defaultCategory,
      priority: initialTask?.priority ?? "Medium",
      dueDate: initialTask?.dueDate ?? toDateTimeInputValue(new Date(Date.now() + 24 * 60 * 60 * 1000)),
      reminderDate: initialTask?.reminderDate ?? ""
    }
  });

  return (
    <form className="grid max-w-4xl gap-4 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90" onSubmit={handleSubmit(onSubmit)}>
      <Field error={errors.title?.message} label="Task title">
        <TextInput placeholder="Finish assignment report" {...register("title")} />
      </Field>
      <Field error={errors.description?.message} label="Description">
        <TextArea placeholder="Add useful context, links, or steps." rows={5} {...register("description")} />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field error={errors.categoryId?.message} label="Category">
          <SelectInput {...register("categoryId")}>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field error={errors.priority?.message} label="Priority">
          <SelectInput {...register("priority")}>
            {priorities.map((priority) => (
              <option key={priority}>{priority}</option>
            ))}
          </SelectInput>
        </Field>
        <Field error={errors.dueDate?.message} label="Due date">
          <TextInput type="datetime-local" {...register("dueDate")} />
        </Field>
        <Field error={errors.reminderDate?.message} label="Reminder date">
          <TextInput type="datetime-local" {...register("reminderDate")} />
        </Field>
      </div>
      <Button className="w-full md:w-fit" disabled={isSubmitting} type="submit">
        <Save className="h-4 w-4" />
        {isSubmitting ? "Saving..." : submitLabel}
      </Button>
    </form>
  );
}
