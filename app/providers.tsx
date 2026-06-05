"use client";

import { useEffect } from "react";
import { AuthProvider } from "@/context/auth-context";
import { useSettingsStore } from "@/context/settings-store";
import { ToastProvider } from "@/context/toast-context";
import { getFirebaseAnalytics } from "@/lib/firebase";
import { listenForForegroundMessages } from "@/services/notification-service";

function ThemeBridge({ children }: { children: React.ReactNode }) {
  const theme = useSettingsStore((state) => state.theme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return children;
}

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    getFirebaseAnalytics().catch(() => undefined);
    let unsubscribe: () => void = () => undefined;

    listenForForegroundMessages(() => undefined).then((nextUnsubscribe) => {
      unsubscribe = nextUnsubscribe;
    }).catch(() => undefined);

    return () => unsubscribe();
  }, []);

  return (
    <AuthProvider>
      <ToastProvider>
        <ThemeBridge>{children}</ThemeBridge>
      </ToastProvider>
    </AuthProvider>
  );
}
