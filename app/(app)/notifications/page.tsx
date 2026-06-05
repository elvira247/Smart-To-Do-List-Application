"use client";

import { Bell, CheckCircle2 } from "lucide-react";
import { useEffect } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useToast } from "@/context/toast-context";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import { markNotificationRead, requestNotificationToken } from "@/services/notification-service";
import { formatDateTime } from "@/utils/date";

export default function NotificationsPage() {
  const { firebaseUser } = useAuth();
  const { notifications } = useNotifications(firebaseUser?.uid);
  const { showToast } = useToast();

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  async function enableFcm() {
    const token = await requestNotificationToken().catch(() => null);
    showToast(token ? "Firebase Cloud Messaging enabled." : "Add a VAPID key to enable FCM.", token ? "success" : "info");
  }

  return (
    <>
      <PageHeader
        actions={
          <Button onClick={enableFcm}>
            <Bell className="h-4 w-4" />
            Enable FCM
          </Button>
        }
        description="View upcoming reminders, missed reminders, and notification history."
        eyebrow="Reminders"
        title="Notifications"
      />
      <section className="grid gap-3">
        {notifications.map((notification) => (
          <article className="flex flex-col gap-3 rounded-xl border border-white/70 bg-white/90 p-4 shadow-lg shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/90 sm:flex-row sm:items-center sm:justify-between" key={notification.id}>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-black">{notification.title}</h2>
                <span className="rounded-full bg-teal-50 px-2 py-1 text-xs font-black text-teal-700">{notification.status}</span>
                {!notification.read ? <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-black text-amber-700">Unread</span> : null}
              </div>
              <p className="mt-2 text-sm leading-6 text-slate-500">{notification.message}</p>
              <p className="mt-1 text-xs font-bold text-slate-400">
                {formatNotificationDate(notification.createdAt)}
              </p>
            </div>
            {!notification.read ? (
              <Button onClick={() => markNotificationRead(notification.id).catch(() => showToast("Could not update notification.", "error"))} variant="secondary">
                <CheckCircle2 className="h-4 w-4" />
                Mark read
              </Button>
            ) : null}
          </article>
        ))}
        {notifications.length === 0 ? (
          <EmptyState description="Task reminders and notification history will appear here." title="No notifications yet" />
        ) : null}
      </section>
    </>
  );
}

function formatNotificationDate(value: unknown) {
  if (!value) return "Pending timestamp";
  if (typeof value === "string") return formatDateTime(value);
  if (typeof value === "object" && "toDate" in value && typeof value.toDate === "function") {
    return formatDateTime(value.toDate().toISOString());
  }
  return "Pending timestamp";
}
