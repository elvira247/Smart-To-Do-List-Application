"use client";

import { create } from "zustand";
import type { ThemeMode } from "@/types";

type SettingsState = {
  theme: ThemeMode;
  notificationsEnabled: boolean;
  setTheme: (theme: ThemeMode) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
};

export const useSettingsStore = create<SettingsState>((set) => ({
  theme: "light",
  notificationsEnabled: true,
  setTheme: (theme) => set({ theme }),
  setNotificationsEnabled: (notificationsEnabled) => set({ notificationsEnabled })
}));
