import Link from "next/link";

export function AuthCard({
  title,
  description,
  children,
  footer
}: {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,0.18),transparent_34rem),linear-gradient(135deg,#f8fafc,#eef4f8_54%,#ffffff)] px-4 py-10">
      <section className="w-full max-w-md rounded-2xl border border-white/75 bg-white/90 p-6 shadow-2xl shadow-slate-950/10 backdrop-blur">
        <Link className="mb-6 inline-flex items-center gap-2 text-sm font-black text-slate-950" href="/">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-slate-950 text-white">S</span>
          Smart To-Do
        </Link>
        <h1 className="text-3xl font-black tracking-normal text-slate-950">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">{description}</p>
        <div className="mt-6">{children}</div>
        <div className="mt-5 text-center text-sm font-semibold text-slate-600">{footer}</div>
      </section>
    </main>
  );
}
