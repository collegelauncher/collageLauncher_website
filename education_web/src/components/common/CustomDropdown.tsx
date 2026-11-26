"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { ChevronDown, CheckCircle } from "lucide-react";

interface CustomDropdownProps {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export function CustomDropdown({ value, onChange, options, placeholder, disabled, icon }: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options.slice(0, 100);
    return options
      .filter((opt) => opt.toLowerCase().includes(search.toLowerCase()))
      .slice(0, 100);
  }, [options, search]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Auto-focus search input when dropdown opens
  useEffect(() => {
    if (open) {
      setTimeout(() => searchRef.current?.focus(), 50);
    } else {
      setSearch("");
    }
  }, [open]);

  return (
    <div ref={ref} style={{ position: "relative", width: "100%" }}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => { if (!disabled) setOpen((o) => !o); }}
        disabled={disabled}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          width: "100%",
          height: "46px",
          padding: icon ? "0 36px 0 44px" : "0 36px 0 14px",
          background: disabled ? "#f3f4f6" : "#f9fafb",
          border: `1.5px solid ${open ? "#2563eb" : "#e5e7eb"}`,
          borderRadius: "12px",
          fontSize: "14px",
          fontFamily: '"DM Sans", sans-serif',
          color: value ? "#111827" : "#9ca3af",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
          transition: "all .2s ease",
          boxShadow: open ? "0 0 0 4px rgba(37,99,235,.08)" : "none",
          textAlign: "left",
        }}
      >
        {/* Left icon */}
        {icon && (
          <span style={{
            position: "absolute",
            left: "14px",
            top: "50%",
            transform: "translateY(-50%)",
            color: open ? "#f97316" : "#9ca3af",
            display: "flex",
            alignItems: "center",
          }}>
            {icon}
          </span>
        )}
        {/* Selected text */}
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
        {/* Chevron */}
        <ChevronDown
          style={{
            position: "absolute",
            right: "12px",
            top: "50%",
            transform: open ? "translateY(-50%) rotate(180deg)" : "translateY(-50%) rotate(0deg)",
            transition: "transform .2s ease",
            width: "16px",
            height: "16px",
            color: "#9ca3af",
            flexShrink: 0,
          }}
        />
      </button>

      {/* Dropdown list */}
      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            left: 0,
            right: 0,
            background: "#ffffff",
            border: "1.5px solid #e5e7eb",
            borderRadius: "12px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
            zIndex: 9999,
            overflow: "hidden",
          }}
        >
          {/* Search input */}
          <div style={{ padding: "8px 8px 4px 8px", borderBottom: "1px solid #f3f4f6" }}>
            <input
              ref={searchRef}
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${placeholder.toLowerCase()}...`}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                height: "34px",
                padding: "0 10px",
                border: "1.5px solid #e5e7eb",
                borderRadius: "8px",
                fontSize: "13px",
                fontFamily: '"DM Sans", sans-serif',
                color: "#111827",
                background: "#f9fafb",
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>

          {/* Options list */}
          <ul
            style={{
              maxHeight: "200px",
              overflowY: "auto",
              padding: "6px",
              margin: 0,
              listStyle: "none",
            }}
          >
            {filteredOptions.length === 0 ? (
              <li style={{ padding: "10px 14px", fontSize: "13px", color: "#9ca3af", fontFamily: '"DM Sans", sans-serif' }}>
                No results found
              </li>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = value === opt;
                return (
                  <li
                    key={opt}
                    onClick={() => { onChange(opt); setOpen(false); setSearch(""); }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 14px",
                      borderRadius: "8px",
                      fontSize: "14px",
                      fontFamily: '"DM Sans", sans-serif',
                      fontWeight: isSelected ? 600 : 400,
                      color: isSelected ? "#1d4ed8" : "#111827",
                      background: isSelected ? "#eff6ff" : "transparent",
                      cursor: "pointer",
                      transition: "background .15s ease, color .15s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) {
                        (e.currentTarget as HTMLLIElement).style.background = "#f5f7ff";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) {
                        (e.currentTarget as HTMLLIElement).style.background = "transparent";
                      }
                    }}
                  >
                    {isSelected && <CheckCircle style={{ width: "14px", height: "14px", color: "#2563eb", flexShrink: 0 }} />}
                    {opt}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
