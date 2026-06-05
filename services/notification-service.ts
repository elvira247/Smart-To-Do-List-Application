import { deleteToken, getToken, onMessage } from "firebase/messaging";
import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe
} from "firebase/firestore";
import { db, getFirebaseMessaging } from "@/lib/firebase";
import type { AppNotification, Task } from "@/types";
import { formatDateTime, isReminderDue } from "@/utils/date";

function assertDb() {
  if (!db) throw new Error("Firestore is not configured.");
}

export function subscribeNotifications(
  userId: string,
  callback: (notifications: AppNotification[]) => void,
  onError?: () => void
): Unsubscribe {
  if (!db) {
    callback([]);
    return () => undefined;
  }

  const notificationsQuery = query(
    collection(db!, "notifications"),
    where("userId", "==", userId)
  );

  getDocs(notificationsQuery)
    .then((snapshot) => {
      callback(
        snapshot.docs
          .map((item) => ({
            id: item.id,
            userId: String(item.data().userId),
            taskId: String(item.data().taskId ?? ""),
            title: String(item.data().title ?? ""),
            message: String(item.data().message ?? ""),
            read: Boolean(item.data().read),
            status: item.data().status ?? "Upcoming",
            createdAt: item.data().createdAt ?? null
          }))
          .sort((first, second) => (second.createdAt?.toMillis() ?? 0) - (first.createdAt?.toMillis() ?? 0))
      );
    })
    .catch(() => onError?.());

  return () => undefined;
}

export async function requestNotificationToken() {
  const messaging = await getFirebaseMessaging();
  const vapidKey = process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;

  if (!messaging || !vapidKey) return null;

  return getToken(messaging, {
    vapidKey,
    serviceWorkerRegistration: await navigator.serviceWorker.register("/firebase-messaging-sw.js")
  });
}

export async function releaseNotificationToken() {
  const messaging = await getFirebaseMessaging();
  if (!messaging) return;
  await deleteToken(messaging);
}

export async function createTaskNotification(userId: string, task: Task) {
  if (!db) return;
  return addDoc(collection(db!, "notifications"), {
    userId,
    taskId: task.id,
    title: "Task reminder",
    message: `${task.title} is due ${formatDateTime(task.dueDate)}.`,
    read: false,
    status: isReminderDue(task) ? "Sent" : "Upcoming",
    createdAt: serverTimestamp()
  }).catch(() => undefined);
}

export async function markNotificationRead(notificationId: string) {
  if (!db) return;
  return updateDoc(doc(db!, "notifications", notificationId), {
    read: true,
    status: "Read"
  }).catch(() => undefined);
}

export async function listenForForegroundMessages(callback: (payload: unknown) => void) {
  const messaging = await getFirebaseMessaging();
  if (!messaging) return () => undefined;
  return onMessage(messaging, callback);
}
