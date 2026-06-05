import { PageHeader } from "@/components/shared/page-header";
import { BarChart3, Bell, CheckSquare, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <>
      <PageHeader
        description="A production-ready academic software project for intelligent task management."
        eyebrow="Information"
        title="About Smart To-Do"
      />
      <section className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="rounded-xl border border-white/70 bg-white/90 p-6 leading-7 text-slate-600 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300">
        <p>
          Smart To-Do List is a web-based productivity management system built with Next.js App Router,
          React, TypeScript, Tailwind CSS, Firebase Authentication, Cloud Firestore, and Firebase Cloud
          Messaging.
        </p>
        <p className="mt-4">
          Version 1.0.0 includes authentication, task CRUD, categories, priorities, deadlines, search,
          filtering, smart sorting, notifications, analytics, profile management, and settings.
        </p>
        <p className="mt-4">
          Developer: Academic software project team.
        </p>
        </div>

        <div className="grid gap-3">
          {[
            { label: "Task CRUD", icon: CheckSquare },
            { label: "Analytics", icon: BarChart3 },
            { label: "Reminders", icon: Bell },
            { label: "Secure workspace", icon: ShieldCheck }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <article className="flex items-center gap-3 rounded-xl border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900/90" key={item.label}>
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-200">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-black">{item.label}</span>
              </article>
            );
          })}
        </div>
      </section>
    </>
  );
}
