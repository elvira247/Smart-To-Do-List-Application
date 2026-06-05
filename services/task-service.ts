import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Task } from "@/types";
import type { TaskFormValues } from "@/utils/validation";

function assertDb() {
  if (!db) throw new Error("Firestore is not configured.");
}

const firestoreTasksChangedEvent = "smart-todo-firestore-tasks-changed";

function notifyTasksChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(firestoreTasksChangedEvent));
  }
}

function mapTask(id: string, data: DocumentData): Task {
  return {
    id,
    userId: String(data.userId ?? ""),
    title: String(data.title ?? ""),
    description: String(data.description ?? ""),
    categoryId: String(data.categoryId ?? ""),
    categoryName: data.categoryName ? String(data.categoryName) : undefined,
    priority: data.priority ?? "Medium",
    dueDate: String(data.dueDate ?? ""),
    reminderDate: String(data.reminderDate ?? ""),
    completed: Boolean(data.completed),
    status: data.completed ? "Completed" : "Pending",
    createdAt: data.createdAt ?? null,
    updatedAt: data.updatedAt ?? null
  };
}

export function subscribeTasks(userId: string, callback: (tasks: Task[]) => void, onError?: () => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  if (!db) {
    onError?.();
    return () => undefined;
  }

  const tasksQuery = query(
    collection(db!, "tasks"),
    where("userId", "==", userId)
  );

  const loadTasks = () => {
    getDocs(tasksQuery)
      .then((snapshot) => {
        callback(sortTasksByCreatedAt(snapshot.docs.map((item) => mapTask(item.id, item.data()))));
      })
      .catch(() => {
        onError?.();
      });
  };

  loadTasks();
  window.addEventListener(firestoreTasksChangedEvent, loadTasks);

  return () => window.removeEventListener(firestoreTasksChangedEvent, loadTasks);
}

export async function getTask(taskId: string) {
  assertDb();
  const snapshot = await getDoc(doc(db!, "tasks", taskId));
  return snapshot.exists() ? mapTask(snapshot.id, snapshot.data()) : null;
}

export async function createTask(userId: string, values: TaskFormValues) {
  assertDb();
  const taskRef = await addDoc(collection(db!, "tasks"), {
    userId,
    title: values.title.trim(),
    description: values.description?.trim() ?? "",
    categoryId: values.categoryId,
    priority: values.priority,
    dueDate: values.dueDate,
    reminderDate: values.reminderDate ?? "",
    completed: false,
    status: "Pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  if (values.reminderDate) {
    await addDoc(collection(db!, "notifications"), {
      userId,
      taskId: taskRef.id,
      title: "Task reminder scheduled",
      message: `${values.title.trim()} has a reminder configured.`,
      read: false,
      status: "Upcoming",
      createdAt: serverTimestamp()
    });
  }

  notifyTasksChanged();
  return taskRef;
}

export async function updateTask(taskId: string, values: TaskFormValues) {
  assertDb();
  await updateDoc(doc(db!, "tasks", taskId), {
    title: values.title.trim(),
    description: values.description?.trim() ?? "",
    categoryId: values.categoryId,
    priority: values.priority,
    dueDate: values.dueDate,
    reminderDate: values.reminderDate ?? "",
    updatedAt: serverTimestamp()
  });
  notifyTasksChanged();
}

export async function toggleTask(task: Task) {
  assertDb();
  const completed = !task.completed;

  await updateDoc(doc(db!, "tasks", task.id), {
    completed,
    status: completed ? "Completed" : "Pending",
    updatedAt: serverTimestamp()
  });
  notifyTasksChanged();
}

export async function deleteTask(taskId: string) {
  assertDb();
  await deleteDoc(doc(db!, "tasks", taskId));
  notifyTasksChanged();
}

function sortTasksByCreatedAt(tasks: Task[]) {
  return tasks.sort((first, second) => {
    const firstTime = first.createdAt?.toMillis() ?? 0;
    const secondTime = second.createdAt?.toMillis() ?? 0;
    return secondTime - firstTime;
  });
}
