"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, ShieldCheck, UserCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Field, TextInput } from "@/components/ui/field";
import { useToast } from "@/context/toast-context";
import { useAuth } from "@/hooks/use-auth";
import { updateUserProfile } from "@/services/auth-service";
import { profileSchema, type ProfileFormValues } from "@/utils/validation";

export default function ProfilePage() {
  const { firebaseUser, profile, refreshProfile } = useAuth();
  const { showToast } = useToast();
  const {
    formState: { errors, isSubmitting },
    handleSubmit,
    register
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      fullName: profile?.fullName ?? "",
      profileImage: profile?.profileImage ?? ""
    }
  });

  async function onSubmit(values: ProfileFormValues) {
    if (!firebaseUser) return;
    await updateUserProfile(firebaseUser, values);
    await refreshProfile().catch(() => undefined);
    showToast("Profile updated.", "success");
  }

  return (
    <>
      <PageHeader description="Manage user information and account details." eyebrow="Account" title="Profile" />
      <section className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <aside className="rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
          <div className="grid h-20 w-20 place-items-center overflow-hidden rounded-2xl bg-slate-950 text-white">
            {profile?.profileImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={profile.fullName} className="h-full w-full object-cover" src={profile.profileImage} />
            ) : (
              <UserCircle className="h-10 w-10" />
            )}
          </div>
          <h2 className="mt-4 text-xl font-black">{profile?.fullName ?? "Smart User"}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-500">
            <Mail className="h-4 w-4" />
            {profile?.email}
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700 dark:bg-teal-950 dark:text-teal-200">
            <ShieldCheck className="h-4 w-4" />
            Firebase protected
          </p>
        </aside>

        <form className="grid gap-4 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90" onSubmit={handleSubmit(onSubmit)}>
          <Field error={errors.fullName?.message} label="Full name">
            <TextInput {...register("fullName")} />
          </Field>
          <Field label="Email">
            <TextInput disabled value={profile?.email ?? ""} />
          </Field>
          <Field error={errors.profileImage?.message} label="Profile image URL">
            <TextInput placeholder="https://..." {...register("profileImage")} />
          </Field>
          <Button className="w-full sm:w-fit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Saving..." : "Save profile"}
          </Button>
        </form>
      </section>
    </>
  );
}
