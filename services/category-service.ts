import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type { Category } from "@/types";

export const defaultCategoryNames = ["Work", "School", "Personal", "Home", "Health"];

export function getFallbackCategories(userId: string): Category[] {
  return defaultCategoryNames.map((name) => ({
    id: `default-${name.toLowerCase()}`,
    userId,
    name,
    createdAt: null
  }));
}

function assertDb() {
  if (!db) throw new Error("Firestore is not configured.");
}

const localCategoriesEvent = "smart-todo-local-categories";

function localCategoriesKey(userId: string) {
  return `smart-todo:categories:${userId}`;
}

function readLocalCategories(userId: string): Category[] {
  if (typeof window === "undefined") return [];

  try {
    return JSON.parse(window.localStorage.getItem(localCategoriesKey(userId)) ?? "[]") as Category[];
  } catch {
    return [];
  }
}

function writeLocalCategories(userId: string, categories: Category[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(localCategoriesKey(userId), JSON.stringify(categories));
  window.dispatchEvent(new CustomEvent(localCategoriesEvent, { detail: { userId } }));
}

function subscribeLocalCategories(userId: string, callback: (categories: Category[]) => void): Unsubscribe {
  callback(readLocalCategories(userId));

  const listener = (event: Event) => {
    const detail = (event as CustomEvent<{ userId: string }>).detail;
    if (detail?.userId === userId) callback(readLocalCategories(userId));
  };

  window.addEventListener(localCategoriesEvent, listener);
  return () => window.removeEventListener(localCategoriesEvent, listener);
}

export function subscribeCategories(
  userId: string,
  callback: (categories: Category[]) => void,
  onError?: () => void
): Unsubscribe {
  if (typeof window === "undefined") return () => undefined;
  if (!db) return subscribeLocalCategories(userId, callback);

  const categoriesQuery = query(
    collection(db!, "categories"),
    where("userId", "==", userId)
  );

  const unsubscribeLocal = subscribeLocalCategories(userId, (localCategories) => {
    callback(localCategories.length > 0 ? localCategories : getFallbackCategories(userId));
  });

  getDocs(categoriesQuery)
    .then((snapshot) => {
      const remoteCategories = snapshot.docs
        .map((item) => ({
          id: item.id,
          userId: String(item.data().userId),
          name: String(item.data().name),
          createdAt: item.data().createdAt ?? null
        }))
        .sort((first, second) => first.name.localeCompare(second.name));

      if (remoteCategories.length > 0) callback(remoteCategories);
    })
    .catch(() => {
      const localCategories = readLocalCategories(userId);
      callback(localCategories.length > 0 ? localCategories : getFallbackCategories(userId));
      onError?.();
    });

  return () => {
    unsubscribeLocal();
  };
}

export async function ensureDefaultCategories(userId: string, existingCount: number) {
  if (existingCount > 0) return;

  writeLocalCategories(userId, getFallbackCategories(userId));

  if (!db) {
    return;
  }

  await Promise.allSettled(
    defaultCategoryNames.map((name) =>
      addDoc(collection(db!, "categories"), {
        userId,
        name,
        createdAt: serverTimestamp()
      })
    )
  );
}

export async function createCategory(userId: string, name: string) {
  const category = { id: `local-category-${Date.now()}`, userId, name, createdAt: null };
  writeLocalCategories(userId, [...readLocalCategories(userId), category]);

  if (!db) return { id: category.id };

  try {
    await addDoc(collection(db!, "categories"), {
      userId,
      name,
      createdAt: serverTimestamp()
    });
    return { id: category.id };
  } catch {
    return { id: category.id };
  }
}

export async function updateCategory(categoryId: string, name: string) {
  if (!db || categoryId.startsWith("local-category-") || categoryId.startsWith("default-")) {
    for (const key of Object.keys(window.localStorage).filter((item) => item.startsWith("smart-todo:categories:"))) {
      const userId = key.replace("smart-todo:categories:", "");
      writeLocalCategories(
        userId,
        readLocalCategories(userId).map((category) =>
          category.id === categoryId ? { ...category, name } : category
        )
      );
    }
    return;
  }

  return updateDoc(doc(db!, "categories", categoryId), { name }).catch(() => undefined);
}

export async function deleteCategory(categoryId: string) {
  if (!db || categoryId.startsWith("local-category-") || categoryId.startsWith("default-")) {
    for (const key of Object.keys(window.localStorage).filter((item) => item.startsWith("smart-todo:categories:"))) {
      const userId = key.replace("smart-todo:categories:", "");
      writeLocalCategories(
        userId,
        readLocalCategories(userId).filter((category) => category.id !== categoryId)
      );
    }
    return;
  }

  return deleteDoc(doc(db!, "categories", categoryId)).catch(() => undefined);
}
