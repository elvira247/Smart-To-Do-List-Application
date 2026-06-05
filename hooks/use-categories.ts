"use client";

import { useEffect, useState } from "react";
import { ensureDefaultCategories, getFallbackCategories, subscribeCategories } from "@/services/category-service";
import type { Category } from "@/types";

export function useCategories(userId?: string) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      setCategories([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    let unsubscribe: () => void = () => undefined;
    const loadingFallback = window.setTimeout(() => setLoading(false), 1500);

    try {
      unsubscribe = subscribeCategories(
        userId,
        async (items) => {
          setCategories(items);
          setLoading(false);
          await ensureDefaultCategories(userId, items.length).catch(() => undefined);
        },
        () => {
          setCategories(getFallbackCategories(userId));
          setLoading(false);
        }
      );
    } catch {
      setCategories(getFallbackCategories(userId));
      setLoading(false);
    }

    return () => {
      window.clearTimeout(loadingFallback);
      unsubscribe();
    };
  }, [userId]);

  return { categories, loading };
}
