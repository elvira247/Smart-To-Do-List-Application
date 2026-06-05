"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { FolderPlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { useToast } from "@/context/toast-context";
import { useAuth } from "@/hooks/use-auth";
import { useCategories } from "@/hooks/use-categories";
import { createCategory, deleteCategory, updateCategory } from "@/services/category-service";
import type { Category } from "@/types";
import { categorySchema, type CategoryFormValues } from "@/utils/validation";

export default function CategoriesPage() {
  const { firebaseUser } = useAuth();
  const { categories } = useCategories(firebaseUser?.uid);
  const { showToast } = useToast();
  const [editing, setEditing] = useState<Category | null>(null);
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register,
    reset
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: { name: "" }
  });

  async function onSubmit(values: CategoryFormValues) {
    if (!firebaseUser) return;
    try {
      if (editing) {
        await updateCategory(editing.id, values.name);
        showToast("Category updated.", "success");
        setEditing(null);
      } else {
        await createCategory(firebaseUser.uid, values.name);
        showToast("Category created.", "success");
      }
      reset({ name: "" });
    } catch {
      showToast("Could not save category. Please try again.", "error");
    }
  }

  function startEdit(category: Category) {
    setEditing(category);
    reset({ name: category.name });
  }

  return (
    <>
      <PageHeader
        description="Create custom categories and use them to organize tasks."
        eyebrow="Organization"
        title="Categories"
      />
      <section className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <form className="grid gap-4 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90" onSubmit={handleSubmit(onSubmit)}>
          <h2 className="font-black">{editing ? "Edit category" : "Create category"}</h2>
          <Field error={errors.name?.message} label="Category name">
            <TextInput placeholder="Research" {...register("name")} />
          </Field>
          <div className="flex gap-2">
            <Button disabled={isSubmitting} type="submit">
              <FolderPlus className="h-4 w-4" />
              {editing ? "Save" : "Create"}
            </Button>
            {editing ? (
              <Button onClick={() => { setEditing(null); reset({ name: "" }); }} type="button" variant="secondary">
                Cancel
              </Button>
            ) : null}
          </div>
        </form>

        <div className="grid gap-3">
          {categories.map((category) => (
            <article className="flex items-center justify-between gap-3 rounded-xl border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90" key={category.id}>
              <span className="font-black">{category.name}</span>
              <div className="flex gap-2">
                <Button onClick={() => startEdit(category)} variant="secondary">
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  onClick={async () => {
                    await deleteCategory(category.id).catch(() => showToast("Could not delete category.", "error"));
                  }}
                  variant="danger"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </article>
          ))}
          {categories.length === 0 ? (
            <EmptyState description="Default categories are created automatically after sign-in." title="No categories yet" />
          ) : null}
        </div>
      </section>
    </>
  );
}
