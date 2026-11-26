"use client";

import React, { useState, useCallback, useEffect } from "react";
import { GitCompare } from "lucide-react";
import { College } from "@/types";

import { useRouter } from "next/navigation";

interface CollegeCompareProviderProps {
  children: React.ReactNode;
}

interface CollegeCompareButtonProps {
  college: College;
  className?: string;
  children?: React.ReactNode;
}

interface CompareBarProps {
  onClose: () => void;
}

const MAX_COMPARE = 3;

const CollegeCompareContext = React.createContext<{
  compareList: College[];
  toggleCollege: (college: College) => void;
  isSelected: (collegeId: number) => boolean;
  removeCollege: (collegeId: number) => void;
  clearCompare: () => void;
  count: number;
  maxCompare: number;
} | null>(null);

/* ======================================================
   PROVIDER
====================================================== */

export function CollegeCompareProvider({
  children,
}: CollegeCompareProviderProps) {
  const [compareList, setCompareList] = useState<College[]>([]);
  const [showBar, setShowBar] = useState(false);

  const toggleCollege = useCallback((college: College) => {
    setCompareList((prev) => {
      const exists = prev.find((c) => c.id === college.id);

      // REMOVE
      if (exists) {
        return prev.filter((c) => c.id !== college.id);
      }

      // MAX LIMIT
      if (prev.length >= MAX_COMPARE) {
        alert(`You can compare up to ${MAX_COMPARE} colleges only`);
        return prev;
      }

      // ADD
      return [...prev, college];
    });
  }, []);

  const isSelected = useCallback(
    (collegeId: number) => {
      return compareList.some((c) => c.id === collegeId);
    },
    [compareList]
  );

  const removeCollege = useCallback((collegeId: number) => {
    setCompareList((prev) =>
      prev.filter((c) => c.id !== collegeId)
    );
  }, []);

  const clearCompare = useCallback(() => {
    setCompareList([]);
  }, []);

  useEffect(() => {
    setShowBar(compareList.length > 0);
  }, [compareList]);

  return (
    <CollegeCompareContext.Provider
      value={{
        compareList,
        toggleCollege,
        isSelected,
        removeCollege,
        clearCompare,
        count: compareList.length,
        maxCompare: MAX_COMPARE,
      }}
    >
      {children}

      {showBar && <CompareBar onClose={clearCompare} />}
    </CollegeCompareContext.Provider>
  );
}

/* ======================================================
   HOOK
====================================================== */

export function useCollegeCompare() {
  const context = React.useContext(CollegeCompareContext);

  if (!context) {
    throw new Error(
      "useCollegeCompare must be used within CollegeCompareProvider"
    );
  }

  return context;
}

/* ======================================================
   COMPARE BUTTON
====================================================== */

export function CollegeCompareButton({
  college,
  className = "",
  children,
}: CollegeCompareButtonProps) {
  const { toggleCollege, isSelected } =
    useCollegeCompare();

  const isActive = isSelected(college.id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();

        toggleCollege(college);
      }}
      className={className}
    >
      {isActive ? "Added" : children ?? "Compare"}
    </button>
  );
}

/* ======================================================
   COMPARE BAR
====================================================== */

function CompareBar({ onClose }: CompareBarProps) {
  const {
    compareList,
    removeCollege,
    count,
  } = useCollegeCompare();

  const router = useRouter();

  const handleCompare = () => {
    // MINIMUM 2 REQUIRED
    if (compareList.length < 2) {
      alert("Please select at least 2 colleges");
      return;
    }

    // CREATE IDS
    const ids = compareList
      .map((college) => college.id)
      .join(",");

    // REDIRECT
    router.push(`/colleges/compare?ids=${ids}`);
  };

  if (compareList.length === 0) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-background shadow-2xl">
      <div className="mx-auto max-w-7xl px-4 py-4">

        {/* MOBILE */}
        <div className="flex flex-col gap-3 sm:hidden">

          {/* TOP */}
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-foreground">
              Compare Colleges
            </h3>

            <span className="rounded-full bg-primary-50 px-2.5 py-1 text-xs font-semibold text-primary">
              {count}/{MAX_COMPARE} Selected
            </span>
          </div>

          {/* COLLEGE LIST */}
          <div className="flex flex-col gap-2">
            {compareList.map((college, index) => (
              <div
                key={college.id}
                className="flex items-center justify-between rounded-lg border border-border bg-secondary px-3 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">

                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                    {index + 1}
                  </span>

                  <span className="truncate text-sm font-medium text-foreground">
                    {college.name}
                  </span>
                </div>

                <button
                  onClick={() =>
                    removeCollege(college.id)
                  }
                  className="ml-2 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-red-50 hover:text-red-500"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          {/* BUTTONS */}
          <div className="flex gap-2">

            <button
              onClick={onClose}
              className="flex-1 rounded-full border border-border py-2 text-sm font-medium text-muted-foreground hover:bg-secondary"
            >
              Clear All
            </button>

            <button
              onClick={handleCompare}
              disabled={count < 2}
              className="flex-[2] rounded-full bg-primary py-2 text-sm font-semibold text-white hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Compare Now
            </button>
          </div>
        </div>

        {/* DESKTOP */}
        <div className="hidden sm:flex items-center justify-between gap-4">

          {/* LEFT */}
          <div className="flex flex-wrap items-center gap-3">

            <span className="inline-flex items-center rounded-full bg-primary-50 px-3 py-1.5 text-sm font-semibold text-primary">
              <GitCompare className="mr-1.5 h-4 w-4" />
              {count} Selected
            </span>

            <div className="flex flex-wrap items-center gap-2">
              {compareList.map((college) => (
                <span
                  key={college.id}
                  className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-foreground"
                >
                  <span className="max-w-[150px] truncate">
                    {college.name}
                  </span>

                  <button
                    onClick={() =>
                      removeCollege(college.id)
                    }
                    className="text-muted-foreground hover:text-red-500"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* RIGHT */}
          <div className="flex items-center gap-3">

            <button
              onClick={onClose}
              className="text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Clear All
            </button>

            <button
              onClick={handleCompare}
              disabled={count < 2}
              className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white hover:bg-primary disabled:cursor-not-allowed disabled:opacity-50"
            >
              Compare Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
