"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function ProtectedPageError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="grid min-h-[60vh] place-items-center">
      <section className="w-full max-w-xl rounded-xl border border-white/70 bg-white/90 p-6 text-center shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90">
        <p className="text-xs font-black uppercase tracking-normal text-teal-600 dark:text-teal-300">Page error</p>
        <h1 className="mt-2 text-2xl font-black text-slate-950 dark:text-white">This page hit a runtime error.</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
          The app shell is still available. Try reloading this page, or move to another section from the sidebar.
        </p>
        <Button className="mt-5" onClick={reset} type="button">
          Try again
        </Button>
      </section>
    </main>
  );
}
