import React from "react";

/**
 * Helper function to create a column definition
 */
export const createColumn = (key, options = {}) => ({
  key,
  label: options.label || key,
  width: options.width,
  render: options.render
});

/**
 * Predefined column types for common use cases
 */
export const userColumns = [
  createColumn("user", {
    label: "User Details",
    render: (user) => (
      <div className="flex items-center gap-4">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center overflow-hidden border border-gray-200 group-hover:border-primary-200 group-hover:shadow-md transition-all duration-200">
          {user.avatar ? (
            <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
          ) : (
            <span className="text-2xl text-gray-300">👤</span>
          )}
        </div>
        <div>
          <p className="font-semibold text-gray-900 text-sm hover:text-primary-600 cursor-pointer transition-colors">
            {user.name}
          </p>
          <p className="text-xs text-gray-500 font-medium">{user.email}</p>
          {user.phone && <p className="text-xs text-gray-400 font-medium mt-0.5">{user.phone}</p>}
        </div>
      </div>
    )
  }),
  createColumn("role", {
    label: "Role",
    render: (user) => (
      <span className="px-2.5 py-1 rounded-lg text-sm font-bold uppercase tracking-wider border bg-blue-50 text-blue-600 border-blue-100">
        {user.role?.replace('_', ' ')}
      </span>
    )
  }),
  createColumn("status", {
    label: "Status",
    render: (user) => {
      const isActive = user.isActive && user.status !== 'blocked' && user.status !== 'inactive';
      const status = user.status || (isActive ? 'active' : 'inactive');
      return (
        <span className={`px-2.5 py-1 rounded-lg text-sm font-bold uppercase tracking-wider border ${isActive ? 'bg-green-50 text-green-600 border-green-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>
          {isActive ? 'Active' : 'Inactive'}
        </span>
      );
    }
  }),
  createColumn("createdAt", {
    label: "Joined Date",
    render: (user) => (
      <div className="flex items-center gap-1.5 text-xs text-gray-500 font-medium">
        <span>📅</span>
        {new Date(user.createdAt).toLocaleDateString()}
      </div>
    )
  }),
  createColumn("actions", {
    label: "Actions",
    render: ({ _id, onEdit, onDelete }) => (
      <div className="flex items-center gap-2">
        {onEdit && (
          <button 
            onClick={(e) => { e.stopPropagation(); onEdit({ _id }); }}
            className="px-2.5 py-1.5 text-xs font-medium bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
          >
            Edit
          </button>
        )}
        {onDelete && (
          <button 
            onClick={(e) => { e.stopPropagation(); onDelete(_id); }}
            className="px-2.5 py-1.5 text-xs font-medium bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    )
  })
];

/**
 * Common column formatter utilities
 */
export const formatDateCell = (dateString) => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

export const formatCurrencyCell = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

export const formatNumberCell = (num) => {
  return new Intl.NumberFormat('en-IN').format(num);
};
