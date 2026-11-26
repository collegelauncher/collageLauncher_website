"use client";

import React from "react";
import Button from "./Button";

const Pagination = ({ 
  currentPage, 
  totalPages, 
  onPageChange, 
  totalItems, 
  itemsPerPage,
  className = "" 
}) => {
  if (!totalPages || totalPages <= 1) return null;

  const showingCount = Math.min(itemsPerPage, totalItems);

  // Generate page numbers with ellipsis for large page counts
  const getPageNumbers = () => {
    const pages = [];
    const showEllipsis = totalPages > 7;
    
    if (!showEllipsis) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      // Calculate range around current page
      let start = Math.max(2, currentPage - 1);
      let end = Math.min(totalPages - 1, currentPage + 1);
      
      // Adjust if at edges
      if (currentPage <= 3) {
        start = 2;
        end = Math.min(4, totalPages - 1);
      } else if (currentPage >= totalPages - 2) {
        start = Math.max(totalPages - 3, 2);
        end = totalPages - 1;
      }
      
      // Add ellipsis before middle pages if needed
      if (start > 2) {
        pages.push('...');
      }
      
      // Add middle pages
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      // Add ellipsis after middle pages if needed
      if (end < totalPages - 1) {
        pages.push('...');
      }
      
      // Always show last page
      if (totalPages > 1) {
        pages.push(totalPages);
      }
    }
    
    return pages;
  };

  return (
    <div className={`mt-8 flex flex-col sm:flex-row items-center justify-between gap-6 ${className}`}>
      {/* showing info */}
      <p className="text-sm font-medium text-gray-600">
        Showing <span className="text-gray-900 font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="text-gray-900 font-medium">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of <span className="text-gray-900 font-medium">{totalItems}</span> results
      </p>
      
      {/* pagination controls */}
      <div className="flex items-center gap-3">
        <Button 
          variant="outline" 
          size="sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="px-4 py-2.5"
        >
          Previous
        </Button>

        <div className="flex items-center gap-2">
          {getPageNumbers().map((pageNum, idx) => (
            pageNum === '...' ? (
              <span 
                key={`ellipsis-${idx}`} 
                className="w-10 h-10 flex items-center justify-center text-gray-400 text-sm"
              >
                ...
              </span>
            ) : (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                className={`
                  w-10 h-10 rounded-xl text-sm font-medium transition-all duration-200 ease-in-out
                  flex items-center justify-center
                  ${currentPage === pageNum 
                    ? "bg-primary-600 text-white shadow-lg shadow-primary-200/50 hover:shadow-primary-300/50" 
                    : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-200 hover:border-gray-300 hover:text-gray-900"
                  }
                `}
              >
                {pageNum}
              </button>
            )
          ))}
        </div>

        <Button 
          variant="outline" 
          size="sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="px-4 py-2.5"
        >
          Next
        </Button>
      </div>
    </div>
  );
};

export default Pagination;
