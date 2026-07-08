import { useState, useEffect } from "react";

export interface LocalRegistry {
  id: string;
  slug: string;
  title: string;
  editToken: string;
  createdAt: string;
}

export function useLocalRegistries() {
  const [registries, setRegistries] = useState<LocalRegistry[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem("inaravest_registries");
    if (stored) {
      try {
        setRegistries(JSON.parse(stored));
      } catch (e) {
        console.error("Failed to parse local registries", e);
      }
    }
  }, []);

  const addRegistry = (registry: LocalRegistry) => {
    setRegistries((prev) => {
      // Don't add if it already exists
      if (prev.some((r) => r.slug === registry.slug)) return prev;
      const next = [registry, ...prev];
      localStorage.setItem("inaravest_registries", JSON.stringify(next));
      return next;
    });
  };

  const getEditToken = (slug: string) => {
    return registries.find((r) => r.slug === slug)?.editToken || null;
  };

  return { registries, addRegistry, getEditToken };
}

// Global utility for Naira formatting
export const formatNaira = (amount: number) => {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
};
