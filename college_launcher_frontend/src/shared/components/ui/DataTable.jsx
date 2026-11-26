"use client";

import React, { useState, useMemo } from "react";
import {
  RiSearchLine,
  RiLoader4Line,
  RiUserLine,
  RiCloseLine,
  RiSortAsc,
  RiSortDesc,
  RiArrowDownSLine,
  RiArrowUpSLine
} from "react-icons/ri";
import Input from "./Input";
import Button from "./Button";
import Table from "./Table";
import Pagination from "./Pagination";

/**
 * Reusable DataTable component with search, filters, sorting, pagination, and actions
 * Use across: Users, Roles, Permissions, Dashboard tables
 */

const DataTable = ({
  // Data
  data = [],
  columns = [],
  isLoading = false,
  totalItems = 0,
  totalPages = 1,
  currentPage = 1,
  itemsPerPage = 10,

  // Table metadata
  tableId = "datatable",
  emptyMessage = "No data found",
  showDetailPanel = false,
  renderDetailPanel,

  // Search & Filters
  searchPlaceholder = "Search...",
  searchValue = "",
  onSearch,
  filters = [], // [{ key, label, options: [{value, label}] }]
  filterValues = {},
  onFilter,
  sortOrder = "asc",
  onSort,

  // Date range filter
  showDateFilter = false,
  dateRange = { startDate: "", endDate: "" },
  onDateRangeChange,
  showClearButton = true,

  // Actions
  onRowClick,
  onEdit,
  onDelete,
  onCustomAction,
  customActions = [],

  // Pagination
  onPageChange,

  // Children (custom rows)
  children,

  // Additional UI
  renderToolbar,
  renderHeader,
  className = "",
  tableClassName = "",
  selectedRow: propSelectedRow,
  onSelectRow,
}) => {
  const [localSelectedRow, setLocalSelectedRow] = useState(null);
  const selectedRow = propSelectedRow !== undefined ? propSelectedRow : localSelectedRow;
  const setSelectedRow = onSelectRow || setLocalSelectedRow;

  const [sortConfig, setSortConfig] = useState({ key: null, direction: sortOrder });
  const [hoveredRow, setHoveredRow] = useState(null);

  const handleRowClick = (row) => {
    if (onRowClick) {
      onRowClick(row);
    }
    setSelectedRow(row);
  };

  const closeDetailPanel = () => {
    setSelectedRow(null);
    if (onRowClick) onRowClick(null);
  };

  // Generate table rows - either custom children or mapped from data
  const tableRows = children || data.map((row, index) => {
    const rowKey = row._id || row.id || index;
    const isHovered = hoveredRow === rowKey;

    return (
      <tr
        key={rowKey}
        className={`group hover:bg-gray-50/80 transition-all duration-200 ease-in-out border-b border-gray-100 last:border-0 cursor-pointer ${selectedRow?._id === row._id ? 'bg-primary-50/50' : ''
          }`}
        onMouseEnter={() => setHoveredRow(rowKey)}
        onMouseLeave={() => setHoveredRow(null)}
        onClick={() => handleRowClick(row)}
      >
        {columns.map((col, colIndex) => (
          <td
            key={colIndex}
            className="px-4 lg:px-6 py-4 whitespace-nowrap"
            style={{ width: col.width }}
          >
            {col.render ? col.render(row, index) : row[col.key]}
          </td>
        ))}
      </tr>
    );
  });

  // Sort data based on sortConfig
  const sortedData = useMemo(() => {
    if (!sortConfig.key) return data;
    return [...data].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [data, sortConfig]);

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Toolbar / Header Section */}
      {(searchValue !== undefined || filters.length > 0 || showDateFilter || renderToolbar) && (
        <div className="bg-white p-6 lg:p-8 rounded-2xl border border-gray-100 shadow-sm">
          <div className="space-y-5">
            {/* Custom Toolbar */}
            {renderToolbar && renderToolbar()}

            {/* Search & Filters Row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto] items-start sm:items-center">
              {/* Search */}
              {onSearch && (
                <div className="col-span-1 sm:col-span-2 lg:col-span-1">
                  <div className="relative">
                    {/* Search Icon */}
                    <RiSearchLine
                      className="
          absolute left-4 top-1/2 z-10
          -translate-y-1/2
          h-5 w-5 text-gray-400
          pointer-events-none
        "
                    />

                    {/* Input */}
                    <Input
                      placeholder={searchPlaceholder}
                      value={searchValue}
                      onChange={onSearch}
                      className="
          w-full h-12 rounded-xl
          border border-gray-200
          bg-gray-50/70
          pl-12 pr-4
          text-sm text-gray-700
          placeholder:text-gray-400
          shadow-sm
          transition-all duration-200

          hover:border-gray-300
          focus:border-primary-500
          focus:bg-white
          focus:ring-4 focus:ring-primary-100
          focus:outline-none
        "
                    />
                  </div>
                </div>
              )}


              {/* Filters */}
              {filters.length > 0 && (
                <div className="col-span-1 sm:col-span-2 lg:col-span-auto flex flex-col lg:flex-row gap-3 w-full lg:w-auto">
                  {filters.map((filter) => (
                    <div key={filter.key} className="flex-1 lg:flex-none min-w-[120px]">
                      <select
                        className="flex-1 w-full bg-white border border-gray-200 text-gray-800 text-sm font-semibold rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all duration-200 ease-in-out uppercase tracking-wider hover:border-gray-300 appearance-none bg-[url('data:image/svg+xml;utf8,<svg fill%3D%22none%22 stroke%3D%22%239CA3AF%22 stroke-width%3D%222%22 viewBox%3D%220 0 24 24%22 xmlns%3D%22http://www.w3.org/2000/svg%22%3E<path d%3D%22M6 9l6 6 6-6%22/%3E%3C/svg%3E')] bg-[right_0.5rem_center] bg-no-repeat pr-10"
                        value={filterValues[filter.key] || ""}
                        onChange={(e) => onFilter?.(filter.key, e.target.value)}
                      >
                        <option value="">-- {filter.label} --</option>
                        {filter.options.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}

                  {/* Sorting */}
                  {onSort && (
                    <div className="flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-3 hover:border-gray-300 transition-all duration-200 ease-in-out flex-1 lg:flex-none min-w-[140px]">
                      <div className="flex items-center gap-1.5 w-full">
                        <button
                          onClick={() => {
                            const newKey = columns[0].key || 'id';
                            setSortConfig({ key: newKey, direction: 'asc' });
                            onSort?.(newKey, 'asc');
                          }}
                          className={`flex-1 flex items-center justify-between p-2.5 rounded-lg transition-all duration-200 ease-in-out ${sortConfig.key === (columns[0].key || 'id') && sortConfig.direction === 'asc'
                            ? 'bg-primary-50 text-primary-600'
                            : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                            }`}
                        >
                          <span className="text-left text-xs font-medium">{columns[0].label}</span>
                          <span className="text-xs">
                            {sortConfig.key === (columns[0].key || 'id') && sortConfig.direction === 'asc'
                              ? <RiArrowUpSLine className="h-4 w-4" />
                              : <RiArrowDownSLine className="h-4 w-4" />}
                          </span>
                        </button>

                        {columns.length > 1 && (
                          <button
                            onClick={() => {
                              const newKey = columns[1].key || 'name';
                              setSortConfig({ key: newKey, direction: 'asc' });
                              onSort?.(newKey, 'asc');
                            }}
                            className={`flex-1 flex items-center justify-between p-2.5 rounded-lg transition-all duration-200 ease-in-out ${sortConfig.key === (columns[1].key || 'id') && sortConfig.direction === 'asc'
                              ? 'bg-primary-50 text-primary-600'
                              : 'text-gray-400 hover:bg-gray-50 hover:text-gray-600'
                              }`}
                          >
                            <span className="text-left text-xs font-medium">{columns[1].label}</span>
                            <span className="text-xs">
                              {sortConfig.key === (columns[1].key || 'id') && sortConfig.direction === 'asc'
                                ? <RiArrowUpSLine className="h-4 w-4" />
                                : <RiArrowDownSLine className="h-4 w-4" />}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Date Filters */}
                  {showDateFilter && onDateRangeChange && (
                    <div className="col-span-1 sm:col-span-2 lg:col-span-auto flex items-center gap-3 w-full lg:w-auto">
                      <div className="flex-1 min-w-[140px]">
                        <label className="text-xs font-medium text-gray-500 mb-1 block">Start Date</label>
                        <input
                          type="date"
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all duration-200 ease-in-out hover:border-gray-300"
                          value={dateRange.startDate || ''}
                          onChange={(e) => onDateRangeChange('startDate', e.target.value)}
                        />
                      </div>
                      <span className="text-gray-300 self-center">-</span>
                      <div className="flex-1 min-w-[140px]">
                        <label className="text-xs font-medium text-gray-500 mb-1 block">End Date</label>
                        <input
                          type="date"
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm font-medium text-gray-800 outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all duration-200 ease-in-out hover:border-gray-300"
                          value={dateRange.endDate || ''}
                          onChange={(e) => onDateRangeChange('endDate', e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Clear Filters Button */}
            {showClearButton && (
              <div className="self-end lg:self-start mt-4 lg:mt-0">
                {(filterValues && Object.values(filterValues).some(v => v)) || dateRange.startDate || dateRange.endDate ? (
                  <button
                    onClick={() => {
                      if (onFilter) {
                        Object.keys(filterValues).forEach(key => onFilter(key, ''));
                      }
                      if (onDateRangeChange) {
                        onDateRangeChange('startDate', '');
                        onDateRangeChange('endDate', '');
                      }
                    }}
                    className="text-sm font-medium text-primary-600 hover:text-primary-700 uppercase tracking-wider transition-colors duration-200 ease-in-out flex items-center gap-2 px-4 py-2.5 bg-primary-50/50 rounded-xl hover:bg-primary-100/50"
                  >
                    <RiCloseLine className="h-4 w-4" />
                    Clear All Filters
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="relative bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-white/90 backdrop-blur-[4px] z-20 flex flex-col items-center justify-center">
            <RiLoader4Line className="text-5xl animate-spin text-primary-600" />
            <p className="text-sm font-medium text-primary-600 mt-4 uppercase tracking-widest">
              Loading {tableId}...
            </p>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <Table columns={columns.map(col => col.label)} className={tableClassName}>
            {tableRows}

            {/* Empty State */}
            {!isLoading && sortedData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-8 py-16 text-center">
                  <div className="space-y-4">
                    <div className="h-20 w-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <RiUserLine className="text-4xl text-gray-300" />
                    </div>
                    <p className="text-lg font-semibold text-gray-600">{emptyMessage}</p>
                    <p className="text-sm text-gray-500">
                      Try adjusting your filters or search query
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </Table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && onPageChange && (
          <div className="bg-gray-50/50 px-6 lg:px-8 py-5 border-t border-gray-100">
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={onPageChange}
            />
          </div>
        )}
      </div>

      {/* Detail Panel (Slide-in) */}
      {selectedRow && showDetailPanel && renderDetailPanel && (
        <>
          <div
            className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm z-50"
            onClick={closeDetailPanel}
          />
          <div className="fixed right-0 top-0 h-full w-full max-w-2xl bg-white z-50 shadow-2xl border-l border-gray-100 flex flex-col">
            <div className="p-7 border-b border-gray-100 flex items-center justify-between bg-white">
              <h3 className="text-xl font-bold text-gray-900 tracking-tight">
                {renderHeader ? renderHeader(selectedRow) : 'Details'}
              </h3>
              <button
                onClick={closeDetailPanel}
                className="p-3 hover:bg-gray-100 rounded-xl transition-colors duration-200 ease-in-out text-gray-400 hover:text-gray-900"
              >
                <RiCloseLine className="text-3xl" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-7">
              {renderDetailPanel(selectedRow)}
            </div>

            {/* Action Buttons in Footer */}
            {(onEdit || onDelete || customActions.length > 0) && (
              <div className="p-7 border-t border-gray-100 bg-gray-50/50 space-y-4">
                <div className="flex flex-col sm:flex-row sm:gap-4 w-full">
                  {onEdit && (
                    <Button
                      variant="primary"
                      size="lg"
                      className="flex-1"
                      onClick={() => {
                        onEdit(selectedRow);
                        closeDetailPanel();
                      }}
                    >
                      Edit
                    </Button>
                  )}
                  {customActions.map((action, idx) => (
                    <Button
                      key={idx}
                      variant={action.variant || 'outline'}
                      size="lg"
                      className="flex-1"
                      onClick={() => {
                        action.onClick(selectedRow);
                        closeDetailPanel();
                      }}
                    >
                      {action.label}
                    </Button>
                  ))}
                  {onDelete && (
                    <Button
                      variant="danger"
                      size="lg"
                      className="flex-1"
                      onClick={() => {
                        onDelete(selectedRow);
                        closeDetailPanel();
                      }}
                    >
                      Delete
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default DataTable;
