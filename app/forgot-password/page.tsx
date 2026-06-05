"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { AuthCard } from "@/components/auth/auth-card";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { useToast } from "@/context/toast-context";
import { sendResetEmail } from "@/services/auth-service";
import { resetPasswordSchema, type ResetPasswordFormValues } from "@/utils/validation";

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema)
  });

  async function onSubmit(values: ResetPasswordFormValues) {
    try {
      await sendResetEmail(values.email);
      showToast("Password reset email sent.", "success");
    } catch {
      showToast("Could not send reset email.", "error");
    }
  }

  return (
    <AuthCard
      description="Enter your email and Firebase will send a password reset link."
      footer={<Link className="text-teal-600" href="/login">Back to login</Link>}
      title="Forgot password"
    >
      <form className="grid gap-4" onSubmit={handleSubmit(onSubmit)}>
        <Field error={errors.email?.message} label="Email">
          <TextInput autoComplete="email" type="email" {...register("email")} />
        </Field>
        <Button disabled={isSubmitting} type="submit">
          {isSubmitting ? "Sending..." : "Send reset link"}
        </Button>
      </form>
    </AuthCard>
  );
}
