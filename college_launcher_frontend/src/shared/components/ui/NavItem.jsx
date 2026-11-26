"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiChevronDown, FiChevronRight } from "react-icons/fi";

export default function NavItem({ href, icon: Icon, label, onClick, subRoutes }) {
  const pathname = usePathname();
  const isActive = pathname === href || (subRoutes && subRoutes.some(route => pathname.startsWith(route.path)));
  const [isOpen, setIsOpen] = useState(isActive);

  if (subRoutes && subRoutes.length > 0) {
    return (
      <div className="flex flex-col">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            flex items-center justify-between px-3 py-2.5 rounded-xl transition-all duration-200 group w-full
            ${isActive 
              ? "bg-primary-50 text-primary-600 font-semibold shadow-sm shadow-primary-100" 
              : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
            }
          `}
        >
          <div className="flex items-center gap-3">
            <Icon className={`text-lg transition-colors ${isActive ? "text-primary-600" : "text-gray-400 group-hover:text-gray-600"}`} />
            <span className="text-sm">{label}</span>
          </div>
          {isOpen ? <FiChevronDown className="text-gray-400" /> : <FiChevronRight className="text-gray-400" />}
        </button>
        
        {isOpen && (
          <div className="pl-9 pr-3 mt-1 flex flex-col gap-1">
            {subRoutes.map((subRoute) => (
              <Link
                key={subRoute.path}
                href={subRoute.path}
                onClick={onClick}
                className={`
                  text-sm px-3 py-2 rounded-lg transition-colors
                  ${pathname === subRoute.path
                    ? "bg-primary-50 text-primary-600 font-medium"
                    : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                  }
                `}
              >
                {subRoute.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className={`
        flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group
        ${isActive 
          ? "bg-primary-50 text-primary-600 font-semibold shadow-sm shadow-primary-100" 
          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
        }
      `}
    >
      <Icon className={`text-lg transition-colors ${isActive ? "text-primary-600" : "text-gray-400 group-hover:text-gray-600"}`} />
      <span className="text-sm">{label}</span>
      {isActive && (
        <div className="ml-auto w-1 h-1 rounded-full bg-primary-600" />
      )}
    </Link>
  );
}
