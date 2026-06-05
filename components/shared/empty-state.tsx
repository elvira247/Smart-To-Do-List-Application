import { ClipboardList } from "lucide-react";

export function EmptyState({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/75 p-8 text-center shadow-lg shadow-slate-950/5 backdrop-blur dark:border-slate-700 dark:bg-slate-900/75">
      <ClipboardList className="mx-auto mb-3 h-9 w-9 text-teal-500" />
      <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{description}</p>
    </div>
  );
}
