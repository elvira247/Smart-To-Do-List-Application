"use client";

import { useEffect, useState } from "react";
import { subscribeNotifications } from "@/services/notification-service";
import type { AppNotification } from "@/types";

export function useNotifications(userId?: string) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let unsubscribe: () => void = () => undefined;
    const loadingFallback = window.setTimeout(() => setLoading(false), 1500);

    try {
      unsubscribe = subscribeNotifications(
        userId,
        (items) => {
          setNotifications(items);
          setLoading(false);
        },
        () => {
          setNotifications([]);
          setLoading(false);
        }
      );
    } catch {
      setNotifications([]);
      setLoading(false);
    }

    return () => {
      window.clearTimeout(loadingFallback);
      unsubscribe();
    };
  }, [userId]);

  return { notifications, loading };
}
