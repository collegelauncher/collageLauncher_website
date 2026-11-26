"use client";

import { useAuthContext } from "@/provider/AuthContext";
import {
  dashboardRoutes,
  studentRoutes,
  counselorRoutes,
  agentRoutes,
  collegeAdminRoutes,
  financeRoutes,                          // ← ADD
} from "../config/routes";
import NavItem from "../components/ui/NavItem";
import { FiMenu, FiX, FiHome } from "react-icons/fi";

const roleRouteMap = {
  super_admin:   dashboardRoutes,
  admin:         dashboardRoutes,
  student:       studentRoutes,
  counselor:     counselorRoutes,
  agent:         agentRoutes,
  college_admin: collegeAdminRoutes,
  college:       collegeAdminRoutes,
  finance:       financeRoutes,           // ← ADD
};

const getRoleValue = (user) => {
  if (typeof user?.role === 'string') return user.role;
  return user?.role?.value || "super_admin";
};

export default function Sidebar({ onClose }) {
  const { user } = useAuthContext();
  const userRole = getRoleValue(user);
  const routes = roleRouteMap[userRole] || dashboardRoutes;
  const userName = user?.name || "User";
  const roleLabel = userRole?.replace("_", " ").replace(/\b\w/g, l => l.toUpperCase()) || "Admin";
  
  return (
    <>
      {/* Mobile overlay */}
      <div 
        className="fixed inset-0 bg-gray-900/50 backdrop-blur-sm z-40 lg:hidden"
        onClick={onClose}
      />

      {/* Sidebar */}
      <aside className={`
        fixed lg:sticky top-0 left-0 z-50
        w-64 bg-white border-r border-gray-200 flex flex-col h-screen
        transform transition-transform duration-300 ease-in-out
      `}>
        {/* Logo / Header */}
        <div className="h-16 flex items-center justify-between px-4 lg:px-6 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-lg shadow-primary-200">
              <FiHome className="text-white text-lg" />
            </div>
            <span className="text-lg font-bold text-gray-900 tracking-tight hidden sm:block">
              College Launcher
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-2 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {routes.map((route) => (
            <NavItem
              key={route.path}
              href={route.path}
              icon={route.icon}
              label={route.name}
              subRoutes={route.subRoutes}
              onClick={onClose}
            />
          ))}
        </nav>

        {/* User Info Section */}
        <div className="p-4 border-t border-gray-100">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-4 border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-primary-600 shadow-sm">
                <FiHome className="text-lg" />
              </div>
              <div className="flex-1 min-w-0 hidden sm:block">
                <p className="text-xs text-gray-500 font-medium truncate">Signed in as</p>
                <p className="text-sm font-semibold text-gray-900 truncate">{userName}</p>
                <p className="text-xs text-primary-600 font-medium">{roleLabel}</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
