"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Field, PasswordInput, TextInput } from "@/components/ui/field";
import { useToast } from "@/context/toast-context";
import { registerUser } from "@/services/auth-service";
import { registerSchema, type RegisterFormValues } from "@/utils/validation";

export default function RegisterPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema)
  });

  async function onSubmit(values: RegisterFormValues) {
    try {
      await registerUser(values);
      showToast("Account created successfully.", "success");
      router.replace("/dashboard");
    } catch {
      showToast("Registration failed. The email may already be in use.", "error");
    }
  }

  return (
    <AuthCard
      description="Create a secure account for your personal task workspace."
      footer={
        <>
          Already have an account? <Link className="text-teal-600" href="/login">Login</Link>
        </>
      }
      title="Register"
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <Field error={errors.fullName?.message} label="Full name">
          <TextInput autoComplete="name" {...register("fullName")} />
        </Field>
        <Field error={errors.email?.message} label="Email">
          <TextInput autoComplete="email" type="email" {...register("email")} />
        </Field>
        <Field error={errors.password?.message} label="Password">
          <PasswordInput autoComplete="new-password" {...register("password")} />
        </Field>
        <Field error={errors.confirmPassword?.message} label="Confirm password">
          <PasswordInput autoComplete="new-password" {...register("confirmPassword")} />
        </Field>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Creating account..." : "Register"}
        </Button>
      </form>
    </AuthCard>
  );
}
