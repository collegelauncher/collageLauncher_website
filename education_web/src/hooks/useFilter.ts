"use client";

import { useState, useMemo, useCallback } from "react";

export interface FilterOption {
  value: string;
  label: string;
}

export interface UseFilterOptions<T> {
  items: T[];
  searchFields?: (keyof T | string)[];
  defaultSort?: string;
  sortOptions?: FilterOption[];
}

export interface UseFilterReturn<T> {
  filteredItems: T[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sortBy: string;
  setSortBy: (sort: string) => void;
  activeFilters: Record<string, string>;
  setFilter: (key: string, value: string) => void;
  clearFilters: () => void;
  hasActiveFilters: boolean;
  totalCount: number;
}

function getFieldValue(item: unknown, field: string): unknown {
  if (item && typeof item === "object" && field in item) {
    return (item as Record<string, unknown>)[field];
  }
  return null;
}

export function useFilter<T extends object>({
  items,
  searchFields = [],
  defaultSort = "",
  sortOptions = [],
}: UseFilterOptions<T>): UseFilterReturn<T> {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState(defaultSort);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});

  const setFilter = useCallback((key: string, value: string) => {
    setActiveFilters(prev => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const clearFilters = useCallback(() => {
    setActiveFilters({});
    setSearchQuery("");
  }, []);

  const filteredItems = useMemo(() => {
    let result = [...items] as unknown as T[];

    if (searchQuery && searchFields.length > 0) {
      const query = searchQuery.toLowerCase();
      result = result.filter(item =>
        searchFields.some(field => {
          const fieldName = String(field);
          const value = getFieldValue(item, fieldName);
          return typeof value === "string" && value.toLowerCase().includes(query);
        })
      );
    }

    Object.entries(activeFilters).forEach(([key, value]) => {
      if (value && value !== "All") {
        result = result.filter(item => {
          const itemValue = getFieldValue(item, key);
          if (typeof itemValue === "string") {
            return itemValue === value;
          }
          if (typeof itemValue === "number") {
            if (key === "rating") {
              return itemValue >= parseFloat(value.replace("+", ""));
            }
            return itemValue === parseFloat(value);
          }
          return true;
        });
      }
    });

    if (sortBy && sortOptions.length > 0) {
      result.sort((a, b) => {
        switch (sortBy) {
          case "rating":
            return (getFieldValue(b, "rating") as number) - (getFieldValue(a, "rating") as number);
          case "students":
            return (getFieldValue(b, "students") as number) - (getFieldValue(a, "students") as number);
          case "newest":
            return (getFieldValue(b, "founded") as number) - (getFieldValue(a, "founded") as number);
          case "price-low":
            return (getFieldValue(a, "price") as number) - (getFieldValue(b, "price") as number);
          case "price-high":
            return (getFieldValue(b, "price") as number) - (getFieldValue(a, "price") as number);
          default:
            return 0;
        }
      });
    }

    return result;
  }, [items, searchQuery, activeFilters, sortBy, searchFields, sortOptions]);

  const hasActiveFilters = Object.values(activeFilters).some(v => v && v !== "All") || !!searchQuery;

  return {
    filteredItems,
    searchQuery,
    setSearchQuery,
    sortBy,
    setSortBy,
    activeFilters,
    setFilter,
    clearFilters,
    hasActiveFilters,
    totalCount: filteredItems.length,
  };
}