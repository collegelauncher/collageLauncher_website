"use client";

import React, { useMemo } from "react";
import { usePermissions } from "../hooks/useRole";
import { RiLoader4Line, RiCheckboxCircleLine, RiCheckboxBlankLine } from "react-icons/ri";

const PermissionSelector = ({ selectedPermissions, onChange }) => {
  const { data, isLoading } = usePermissions();

  // Robust parsing of permissions data
  const { permissions, categories } = useMemo(() => {
    // If data is a flat array
    if (Array.isArray(data)) {
      const perms = data.map(p => typeof p === 'string' ? { name: p, value: p, category: p.split('.')[0] || 'other' } : p);
      const cats = [...new Set(perms.map(p => p.category))].map(name => ({
        name,
        count: perms.filter(p => p.category === name).length
      }));
      return { permissions: perms, categories: cats };
    }

    // If data follows the documented structure { permissions: [], categories: [] }
    if (data?.permissions) {
      return {
        permissions: data.permissions,
        categories: data.categories || []
      };
    }

    return { permissions: [], categories: [] };
  }, [data]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <RiLoader4Line className="text-3xl animate-spin text-blue-600" />
      </div>
    );
  }

  const togglePermission = (value) => {
    const isSelected = selectedPermissions.includes(value);
    if (isSelected) {
      onChange(selectedPermissions.filter(p => p !== value));
    } else {
      onChange([...selectedPermissions, value]);
    }
  };

  const isAllInCategorySelected = (categoryName) => {
    const categoryPermissions = permissions.filter(p => p.category === categoryName);
    if (categoryPermissions.length === 0) return false;
    return categoryPermissions.every(p => selectedPermissions.includes(p.value));
  };

  const toggleCategory = (categoryName) => {
    const categoryPermissions = permissions.filter(p => p.category === categoryName);
    const categoryValues = categoryPermissions.map(p => p.value);

    if (isAllInCategorySelected(categoryName)) {
      onChange(selectedPermissions.filter(p => !categoryValues.includes(p)));
    } else {
      const newPermissions = [...new Set([...selectedPermissions, ...categoryValues])];
      onChange(newPermissions);
    }
  };

  if (permissions.length === 0) {
    return (
      <div className="p-8 text-center bg-gray-50 rounded-lg border border-dashed border-gray-200">
        <p className="text-sm text-gray-400 italic">No permissions available to assign.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
      {categories.map((cat) => {
        const catPermissions = permissions.filter(p => p.category === cat.name);
        return (
          <div key={cat.name} className="bg-white rounded-lg border border-gray-100 overflow-hidden shadow-sm">
            <div
              className="px-4 py-2 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors"
              onClick={() => toggleCategory(cat.name)}
            >
              <h4 className="text-sm font-black text-gray-900 uppercase tracking-[0.15em]">{cat.name}</h4>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-400">{cat.count} Perms</span>
                {isAllInCategorySelected(cat.name) ? (
                  <RiCheckboxCircleLine className="text-blue-600 text-lg" />
                ) : (
                  <RiCheckboxBlankLine className="text-gray-300 text-lg" />
                )}
              </div>
            </div>
            <div className="p-3 grid grid-cols-1 md:grid-cols-2 gap-2">
              {catPermissions.map((perm) => (
                <label
                  key={perm.value}
                  className={`flex items-start gap-3 p-2 rounded-md cursor-pointer transition-all border ${selectedPermissions.includes(perm.value)
                      ? 'bg-blue-50/50 border-blue-100'
                      : 'bg-white border-transparent hover:bg-gray-50'
                    }`}
                >
                  <input
                    type="checkbox"
                    className="mt-1 h-3.5 w-3.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    checked={selectedPermissions.includes(perm.value)}
                    onChange={() => togglePermission(perm.value)}
                  />
                  <div>
                    <p className={`text-xs font-bold transition-colors ${selectedPermissions.includes(perm.value) ? 'text-blue-700' : 'text-gray-900'
                      }`}>
                      {perm.name || perm.value}
                    </p>
                    {perm.description && (
                      <p className="text-sm text-gray-500 font-medium leading-tight mt-0.5">
                        {perm.description}
                      </p>
                    )}
                  </div>
                </label>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default PermissionSelector;
