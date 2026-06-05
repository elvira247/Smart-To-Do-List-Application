import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  rememberMe: z.boolean().optional()
});

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Full name is required."),
    email: z.email("Enter a valid email address."),
    password: z.string().min(6, "Password must be at least 6 characters."),
    confirmPassword: z.string().min(6, "Confirm your password.")
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"]
  });

export const resetPasswordSchema = z.object({
  email: z.email("Enter a valid email address.")
});

export const taskSchema = z.object({
  title: z.string().trim().min(3, "Task title must be at least 3 characters."),
  description: z.string().trim().max(600, "Description is too long.").optional(),
  categoryId: z.string().min(1, "Choose a category."),
  priority: z.enum(["High", "Medium", "Low"]),
  dueDate: z.string().min(1, "Choose a due date."),
  reminderDate: z.string().optional()
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name is required.").max(40)
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required."),
  profileImage: z.string().url("Use a valid image URL.").optional().or(z.literal(""))
});

export type LoginFormValues = z.infer<typeof loginSchema>;
export type RegisterFormValues = z.infer<typeof registerSchema>;
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;
export type TaskFormValues = z.infer<typeof taskSchema>;
export type CategoryFormValues = z.infer<typeof categorySchema>;
export type ProfileFormValues = z.infer<typeof profileSchema>;
