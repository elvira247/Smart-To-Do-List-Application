"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Field, PasswordInput, TextInput } from "@/components/ui/field";
import { useToast } from "@/context/toast-context";
import { loginUser } from "@/services/auth-service";
import { loginSchema, type LoginFormValues } from "@/utils/validation";

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", rememberMe: true }
  });

  async function onSubmit(values: LoginFormValues) {
    try {
      await loginUser(values);
      showToast("Logged in successfully.", "success");
      router.replace("/dashboard");
    } catch {
      showToast("Login failed. Check your email and password.", "error");
    }
  }

  return (
    <AuthCard
      description="Access your task dashboard and productivity analytics."
      footer={
        <>
          No account? <Link className="text-teal-600" href="/register">Register</Link>
        </>
      }
      title="Login"
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <Field error={errors.email?.message} label="Email">
          <TextInput autoComplete="email" type="email" {...register("email")} />
        </Field>
        <Field error={errors.password?.message} label="Password">
          <PasswordInput autoComplete="current-password" {...register("password")} />
        </Field>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 font-semibold text-slate-600">
            <input className="h-4 w-4" type="checkbox" {...register("rememberMe")} />
            Remember me
          </label>
          <Link className="font-bold text-teal-600" href="/forgot-password">Forgot password?</Link>
        </div>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Logging in..." : "Login"}
        </Button>
      </form>
    </AuthCard>
  );
}
