export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="grid min-h-[240px] place-items-center">
      <div className="rounded-xl border border-white/70 bg-white/90 px-5 py-4 text-sm font-semibold text-slate-600 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-700 dark:bg-slate-900/90 dark:text-slate-300">
        {label}
      </div>
    </div>
  );
}
