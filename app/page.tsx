import { ArrowRight, BarChart3, Bell, CalendarCheck, CheckCircle2, Layers3, ShieldCheck, Sparkles } from "lucide-react";
import { LinkButton } from "@/components/ui/button";

const features = [
  {
    title: "Smart task planning",
    description: "Tasks are highlighted and sorted by urgency, priority, deadline, and status.",
    icon: CheckCircle2
  },
  {
    title: "Reminders",
    description: "Configure Firebase Cloud Messaging and browser reminders for key deadlines.",
    icon: Bell
  },
  {
    title: "Productivity analytics",
    description: "Track completion rates, overdue work, category performance, and weekly progress.",
    icon: BarChart3
  },
  {
    title: "Secure by design",
    description: "Firebase Authentication and Firestore rules keep every user's workspace private.",
    icon: ShieldCheck
  }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.18),transparent_34rem),linear-gradient(135deg,#f8fafc,#eef4f8_54%,#ffffff)] text-slate-950">
      <nav className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-5">
        <span className="inline-flex items-center gap-2 text-lg font-black">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 text-white">S</span>
          Smart To-Do
        </span>
        <div className="flex gap-2">
          <LinkButton href="/login" variant="ghost">Login</LinkButton>
          <LinkButton href="/register">Register</LinkButton>
        </div>
      </nav>

      <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-10 lg:grid-cols-[1fr_460px] lg:items-center lg:py-16">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-white/70 px-3 py-1.5 text-sm font-black text-teal-700 shadow-sm">
            <Sparkles className="h-4 w-4" />
            Premium productivity workspace
          </p>
          <h1 className="max-w-4xl text-5xl font-black leading-tight tracking-normal sm:text-6xl">
            Smart To-Do
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            A focused task command center for priorities, deadlines, reminders, analytics, and clean daily execution.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <LinkButton href="/register">
              Get started
              <ArrowRight className="h-4 w-4" />
            </LinkButton>
            <LinkButton href="/about" variant="secondary">Learn more</LinkButton>
          </div>
        </div>

        <div className="rounded-2xl border border-white/75 bg-white/90 p-5 shadow-2xl shadow-slate-950/10 backdrop-blur">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-black">Today focus</span>
            <span className="rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-700">78% score</span>
          </div>
          <div className="mb-4 grid grid-cols-3 gap-2">
            {[
              { label: "Due", value: "7" },
              { label: "Done", value: "12" },
              { label: "Streak", value: "8d" }
            ].map((item) => (
              <div className="rounded-xl bg-slate-50 p-3" key={item.label}>
                <p className="text-xs font-bold text-slate-500">{item.label}</p>
                <p className="mt-1 text-xl font-black">{item.value}</p>
              </div>
            ))}
          </div>
          {["Submit final report", "Review analytics", "Plan school project"].map((task, index) => (
            <div className="mb-3 rounded-xl border border-slate-100 bg-white p-4 shadow-sm" key={task}>
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold">{task}</span>
                <span className={`rounded-full px-2 py-1 text-xs font-black ${index === 0 ? "bg-red-50 text-red-700" : "bg-blue-50 text-blue-700"}`}>
                  {index === 0 ? "High" : "Medium"}
                </span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-teal-500" style={{ width: `${80 - index * 18}%` }} />
              </div>
            </div>
          ))}
          <div className="mt-4 rounded-xl bg-slate-950 p-4 text-white">
            <div className="flex items-center gap-2 text-sm font-bold text-teal-200">
              <CalendarCheck className="h-4 w-4" />
              Next reminder
            </div>
            <p className="mt-2 text-sm text-slate-200">Project review at 4:30 PM with high priority alerts enabled.</p>
          </div>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-4 px-4 pb-16 md:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => {
          const Icon = feature.icon;
          return (
            <article className="rounded-xl border border-white/70 bg-white/85 p-5 shadow-lg shadow-slate-950/5 backdrop-blur" key={feature.title}>
              <Icon className="mb-4 h-6 w-6 text-teal-600" />
              <h2 className="font-black">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">{feature.description}</p>
            </article>
          );
        })}
      </section>

      <section className="mx-auto grid w-full max-w-7xl gap-4 px-4 pb-16 md:grid-cols-3">
        {[
          { title: "Plan", text: "Capture tasks with category, priority, due date, and reminder context.", icon: Layers3 },
          { title: "Focus", text: "Use smart sorting to surface urgent work and overdue commitments.", icon: CheckCircle2 },
          { title: "Improve", text: "Review analytics that show completion rate, score, and workload mix.", icon: BarChart3 }
        ].map((item) => {
          const Icon = item.icon;
          return (
            <article className="rounded-xl bg-slate-950 p-5 text-white shadow-xl shadow-slate-950/10" key={item.title}>
              <Icon className="h-6 w-6 text-teal-300" />
              <h2 className="mt-4 font-black">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-300">{item.text}</p>
            </article>
          );
        })}
      </section>
    </main>
  );
}
