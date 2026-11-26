"use client";

import { useEffect, RefObject } from "react";

/**
 * Calls `handler` when a mousedown event occurs outside the given ref element.
 * Replaces copy-pasted mousedown listeners in Header, AdmissionPopup, CollegeFilterSidebar.
 */
export function useClickOutside<T extends HTMLElement>(
  ref: RefObject<T | null>,
  handler: () => void,
  enabled = true
): void {
  useEffect(() => {
    if (!enabled) return;

    function onMouseDown(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        handler();
      }
    }

    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [ref, handler, enabled]);
}
