"use client";

import React from "react";

const Table = ({ columns, children, className = "" }) => {
  return (
    <div className={`w-full overflow-hidden rounded-2xl border border-gray-100 shadow-md bg-white ${className}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="bg-gradient-to-r from-gray-50 to-gray-50/50 border-b border-gray-100">
              {columns.map((col, index) => (
                <th 
                  key={index} 
                  className="px-6 lg:px-8 py-4 font-medium text-gray-800 uppercase tracking-wider text-xs"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {children}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Table;
