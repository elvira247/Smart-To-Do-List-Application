"use client";

import {
  BarChart3,
  Bell,
  CheckSquare,
  FolderOpen,
  Home,
  Info,
  LogOut,
  Settings,
  UserCircle
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logoutUser } from "@/services/auth-service";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/tasks", label: "Tasks", icon: CheckSquare },
  { href: "/categories", label: "Categories", icon: FolderOpen },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/notifications", label: "Notifications", icon: Bell },
  { href: "/profile", label: "Profile", icon: UserCircle },
  { href: "/settings", label: "Settings", icon: Settings },
  { href: "/about", label: "About", icon: Info }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile } = useAuth();

  async function handleLogout() {
    await logoutUser().catch(() => undefined);
    router.replace("/login");
  }

  return (
    <div className="min-h-screen bg-transparent text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <aside className="fixed left-0 top-0 hidden h-screen w-72 border-r border-white/70 bg-white/80 p-4 shadow-2xl shadow-slate-950/5 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90 lg:block">
        <Link className="mb-6 flex items-center gap-3 rounded-xl px-2 py-3" href="/dashboard">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-950 font-black text-white dark:bg-white dark:text-slate-950">S</span>
          <span>
            <span className="block text-sm font-black">Smart To-Do</span>
            <span className="block text-xs text-slate-500">Productivity system</span>
          </span>
        </Link>

        <nav className="grid gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold transition ${
                  active
                    ? "bg-slate-950 text-white shadow-sm shadow-slate-950/15 dark:bg-white dark:text-slate-950"
                    : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                }`}
                href={item.href}
                key={item.href}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-slate-200/80 bg-white/70 p-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/40">
          <p className="truncate text-sm font-bold">{profile?.fullName ?? "Smart User"}</p>
          <p className="truncate text-xs text-slate-500">{profile?.email}</p>
          <Button className="mt-3 w-full" onClick={handleLogout} variant="secondary">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </aside>

      <header className="sticky top-0 z-30 border-b border-white/70 bg-white/85 px-4 py-3 shadow-sm backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/90 lg:hidden">
        <div className="flex items-center justify-between">
          <Link className="font-black" href="/dashboard">Smart To-Do</Link>
          <Button onClick={handleLogout} variant="ghost">
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
        <nav className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {navItems.map((item) => (
            <Link
              className="whitespace-nowrap rounded-full bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
              href={item.href}
              key={item.href}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>

      <main className="px-4 py-6 lg:ml-72 lg:px-8">
        <div className="mx-auto w-full max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
