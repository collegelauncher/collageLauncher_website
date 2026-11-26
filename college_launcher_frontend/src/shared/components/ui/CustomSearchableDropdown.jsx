"use client";

import React, { useEffect, useState, useRef, useMemo } from "react";
import { RiArrowDownSLine, RiCheckLine } from "react-icons/ri";

export default function CustomSearchableDropdown({
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  label = "",
  error = "",
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef(null);
  const searchRef = useRef(null);

  const filteredOptions = useMemo(() => {
    if (!search.trim()) return options;
    return options.filter((opt) =>
      opt?.toLowerCase().includes(search.toLowerCase())
    );
  }, [options, search]);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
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
    <div ref={ref} className="relative w-full space-y-1.5">
      {label && (
        <label className="text-sm font-semibold text-gray-700 block">
          {label}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            if (!disabled) setOpen((o) => !o);
          }}
          disabled={disabled}
          className={`flex items-center justify-between w-full h-[42px] px-4 rounded-xl border text-sm font-medium transition-all duration-200 outline-none text-left bg-white
            ${disabled ? "bg-gray-50 border-gray-200 text-gray-400 cursor-not-allowed" : "border-gray-200 text-gray-900 hover:border-gray-300"}
            ${open ? "border-primary-500 ring-4 ring-primary-500/10" : ""}
            ${error ? "border-red-500 focus:border-red-500" : ""}
          `}
        >
          <span className="truncate">{value || placeholder}</span>
          <RiArrowDownSLine
            className={`text-gray-400 text-lg transition-transform duration-200 shrink-0 ${
              open ? "rotate-180" : ""
            }`}
          />
        </button>

        {open && (
          <div className="absolute top-full left-0 right-0 mt-1.5 bg-white border border-gray-150 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150">
            {/* Search Input */}
            <div className="p-2 border-b border-gray-100 bg-gray-50/50">
              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={`Search ${placeholder.toLowerCase()}...`}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-9 px-3 rounded-lg border border-gray-200 text-sm bg-white placeholder-gray-400 outline-none focus:border-primary-500 transition-all duration-150"
              />
            </div>

            {/* Options List */}
            <ul className="max-h-52 overflow-y-auto p-1.5 space-y-0.5">
              {filteredOptions.length === 0 ? (
                <li className="px-3 py-2.5 text-sm text-gray-400 text-center font-medium">
                  No results found
                </li>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = value === opt;
                  return (
                    <li
                      key={opt}
                      onClick={() => {
                        onChange(opt);
                        setOpen(false);
                        setSearch("");
                      }}
                      className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm cursor-pointer transition-all duration-150 font-medium
                        ${
                          isSelected
                            ? "bg-primary-50 text-primary-700"
                            : "text-gray-700 hover:bg-gray-50"
                        }
                      `}
                    >
                      <span className="truncate">{opt}</span>
                      {isSelected && (
                        <RiCheckLine className="text-primary-600 text-base shrink-0 ml-2" />
                      )}
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        )}
      </div>

      {error && (
        <p className="text-xs text-red-500 font-semibold mt-1">
          {error}
        </p>
      )}
    </div>
  );
}
