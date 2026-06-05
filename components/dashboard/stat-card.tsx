import type { LucideIcon } from "lucide-react";

export function StatCard({
  label,
  value,
  icon: Icon,
  helper
}: {
  label: string;
  value: string | number;
  icon: LucideIcon;
  helper?: string;
}) {
  return (
    <article className="rounded-xl border border-white/70 bg-white/85 p-5 shadow-lg shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm font-bold text-slate-500">{label}</span>
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-200">
          <Icon className="h-5 w-5" />
        </span>
      </div>
      <strong className="block text-3xl font-black text-slate-950 dark:text-white">{value}</strong>
      {helper ? <p className="mt-2 text-xs font-semibold text-slate-500">{helper}</p> : null}
    </article>
  );
}
