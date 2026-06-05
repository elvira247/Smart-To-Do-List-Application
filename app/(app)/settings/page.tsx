"use client";

import { Download, LogOut, Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useSettingsStore } from "@/context/settings-store";
import { useToast } from "@/context/toast-context";
import { logoutUser } from "@/services/auth-service";

export default function SettingsPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const theme = useSettingsStore((state) => state.theme);
  const notificationsEnabled = useSettingsStore((state) => state.notificationsEnabled);
  const setTheme = useSettingsStore((state) => state.setTheme);
  const setNotificationsEnabled = useSettingsStore((state) => state.setNotificationsEnabled);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  async function handleLogout() {
    await logoutUser().catch(() => undefined);
    router.replace("/login");
  }

  return (
    <>
      <PageHeader description="Configure theme, notifications, backup options, and account access." eyebrow="Preferences" title="Settings" />
      <section className="grid max-w-4xl gap-4">
        <SettingRow description="Switch between light and dark interface modes." title="Theme">
          <Button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} variant="secondary">
            {mounted && theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            {mounted && theme === "dark" ? "Light mode" : "Dark mode"}
          </Button>
        </SettingRow>
        <SettingRow description="Control browser reminder prompts and Firebase Cloud Messaging usage." title="Notifications">
          <label className="flex items-center gap-2 text-sm font-bold">
            <input
              checked={mounted ? notificationsEnabled : true}
              className="h-4 w-4"
              onChange={(event) => setNotificationsEnabled(event.target.checked)}
              type="checkbox"
            />
            Enabled
          </label>
        </SettingRow>
        <SettingRow description="Export/backup can be connected to Firebase Storage or a CSV generator." title="Data backup">
          <Button onClick={() => showToast("Backup hook ready for extension.", "info")} variant="secondary">
            <Download className="h-4 w-4" />
            Backup data
          </Button>
        </SettingRow>
        <SettingRow description="End your current authenticated Firebase session." title="Logout">
          <Button onClick={handleLogout} variant="danger">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </SettingRow>
      </section>
    </>
  );
}

function SettingRow({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <article className="flex flex-col gap-4 rounded-xl border border-white/70 bg-white/90 p-5 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="font-black">{title}</h2>
        <p className="mt-1 text-sm leading-6 text-slate-500">{description}</p>
      </div>
      {children}
    </article>
  );
}
