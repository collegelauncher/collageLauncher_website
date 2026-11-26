"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import { useDebounce, useClickOutside } from "@/hooks";
import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { useApplication } from "@/context/ApplicationContext";
import { useAuth } from "@/context/AuthContext";
import {
  User,
  Users,
  Building,
  Search,
  Star,
  Menu,
  X,
  Home,
  Settings,
  Briefcase,
  Stethoscope,
  FlaskConical,
  BarChart3,
  Scale,
  Grid3x3,
  ChevronDown,
  GraduationCap,
  FileText,
  LayoutDashboard,
} from "lucide-react";

import { cn, normalizeClassName } from "@/lib/utils";
import { NavDropdown } from "@/features/header/components/NavDropdown";
import { useColleges } from "@/features/colleges/hooks/useColleges";
import { useApiCourses } from "@/features/colleges/hooks/useApiCourses";
import { blogs } from "@/data/blogs";
import AdmissionPopup from "@/components/common/AdmissionPopup";

type DegreeItem = { label: string; href: string };
type TopBarAction = {
  label: string;
  href: string;
  icon: React.ElementType;
};

const DEGREE_ITEMS: DegreeItem[] = [
  { label: "On-Campus Degree", href: "/colleges?studyMode=on-campus" },
  { label: "Online Degree", href: "/colleges?studyMode=online" },
  { label: "International Degree", href: "/colleges?studyMode=international" },
  { label: "Distance Degree", href: "/colleges?studyMode=distance" },
];

const TOP_RIGHT_ACTIONS: TopBarAction[] = [
  { label: "Student Login", href: "/student-login", icon: User },
  { label: "Faculty Login", href: "/faculty-login", icon: Users },
  { label: "Write a review", href: "/write-review", icon: Star },
];

const MOBILE_ACTIONS = [
  { label: "Student Login", href: "/student-login", icon: User },
  { label: "Faculty Login", href: "/faculty-login", icon: Users },
];

const NAVBAR_ITEMS = [
  { label: "Home", href: "/", hasDropdown: false, active: true, icon: Home },

  {
    label: "Engineering",
    href: "/colleges?category=engineering",
    hasDropdown: true,
    active: false,
    icon: Settings,
    dropdownLinks: [
      {
        label: "Engineering Colleges",
        href: "/colleges?category=engineering",
      },
      {
        label: "Engineering Courses",
        href: "/top-courses?category=engineering",
      },
      {
        label: "Entrance Exams",
        href: "/entrance-exams?category=engineering",
      },
    ],
  },

  {
    label: "Management",
    href: "/colleges?category=management",
    hasDropdown: true,
    active: false,
    icon: Briefcase,
    dropdownLinks: [
      { label: "MBA Colleges", href: "/colleges?category=management" },
      {
        label: "Management Courses",
        href: "/top-courses?category=management",
      },
      {
        label: "Entrance Exams",
        href: "/entrance-exams?category=management",
      },
    ],
  },

  {
    label: "Medical",
    href: "/colleges?category=medical",
    hasDropdown: true,
    active: false,
    icon: Stethoscope,
    dropdownLinks: [
      { label: "Medical Colleges", href: "/colleges?category=medical" },
      {
        label: "Medical Courses",
        href: "/top-courses?category=medical",
      },
      {
        label: "Entrance Exams",
        href: "/entrance-exams?category=medical",
      },
    ],
  },

  {
    label: "Science",
    href: "/colleges?category=science",
    hasDropdown: true,
    active: false,
    icon: FlaskConical,
    dropdownLinks: [
      { label: "Science Colleges", href: "/colleges?category=science" },
      {
        label: "Science Courses",
        href: "/top-courses?category=science",
      },
      { label: "Research Opportunities", href: "/research" },
    ],
  },

  {
    label: "Commerce",
    href: "/colleges?category=commerce",
    hasDropdown: true,
    active: false,
    icon: BarChart3,
    dropdownLinks: [
      { label: "Commerce Colleges", href: "/colleges?category=commerce" },
      {
        label: "Commerce Courses",
        href: "/top-courses?category=commerce",
      },
      {
        label: "Professional Courses",
        href: "/top-courses?category=ca-cs",
      },
    ],
  },

  {
    label: "Go Abroad",
    href: "/go-abroad",
    hasDropdown: true,
    active: false,
    icon: Scale,
    dropdownLinks: [
      { label: "Study Abroad", href: "/go-abroad" },
      { label: "IELTS Preparation", href: "/ielts-material" },
      { label: "Scholarships", href: "/scholarships" },
      { label: "Visa Guidance", href: "/visa" },
    ],
  },

  {
    label: "More",
    href: "/more-categories",
    hasDropdown: true,
    active: false,
    icon: Grid3x3,
    dropdownLinks: [
      { label: "About", href: "/about" },
      { label: "All Colleges", href: "/colleges" },
      { label: "All Courses", href: "/top-courses" },
      { label: "Entrance Exams", href: "/entrance-exams" },
      { label: "Education Boards", href: "/boards" },
      { label: "News & Articles", href: "/news" },
      { label: "Contact Us", href: "/contact" },
    ],
  },
];

const NAVBAR_LG_VISIBLE = 4;
const NAVBAR_XL_VISIBLE = 6;

function NavMoreDropdown({
  items,
}: {
  items: typeof NAVBAR_ITEMS;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);

    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const flatItems = items.flatMap((item) =>
    item.hasDropdown && item.dropdownLinks
      ? item.dropdownLinks.map((link) => ({
        label: link.label,
        href: link.href,
        icon: item.icon,
        isChild: true,
      }))
      : [
        {
          label: item.label,
          href: item.href,
          icon: item.icon,
          isChild: false,
        },
      ]
  );

  return (
    <div ref={ref} className="relative flex-shrink-0">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-foreground hover:bg-secondary hover:text-foreground transition-all whitespace-nowrap"
      >
        <Grid3x3 className="h-[16px] w-[16px]" />
        More

        <ChevronDown
          className={cn(
            "h-3 w-3 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-52 bg-background border border-border rounded-lg shadow-xl z-[9999] py-1">
          {flatItems.map((item) => {
            const Icon = item.icon;

            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary hover:text-foreground transition-colors",
                  item.isChild && "pl-5 text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 flex-shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MobileNavItem({
  item,
  onClose,
}: {
  item: (typeof NAVBAR_ITEMS)[number];
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);

  const Icon = item.icon;

  if (!item.hasDropdown || !item.dropdownLinks) {
    return (
      <Link
        href={item.href}
        onClick={onClose}
        className={cn(
          "flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-lg",
          item.active
            ? "bg-accent text-white"
            : "text-foreground hover:bg-secondary"
        )}
      >
        <Icon className="h-4 w-4 flex-shrink-0" />
        <span>{item.label}</span>
      </Link>
    );
  }

  return (
    <div>
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-colors rounded-lg",
          item.active
            ? "bg-accent text-white"
            : "text-foreground hover:bg-secondary"
        )}
      >
        <Icon className="h-4 w-4 flex-shrink-0" />

        <span className="flex-1 text-left">{item.label}</span>

        <ChevronDown
          className={cn(
            "h-3 w-3 flex-shrink-0 transition-transform",
            open && "rotate-180"
          )}
        />
      </button>

      {open && (
        <div className="ml-6 mt-0.5 mb-1 border-l-2 border-border pl-3 flex flex-col gap-0.5">
          {item.dropdownLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={onClose}
              className="block px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 250);
  const searchRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const router = useRouter();
  const [activeSuggestionIdx, setActiveSuggestionIdx] = useState(-1);
  const pathname = usePathname();

  // Close search and profile dropdown on page navigation
  useEffect(() => {
    setSearchOpen(false);
    setSearchQuery("");
    setProfileOpen(false);
  }, [pathname]);

  // Reset active index when query changes
  useEffect(() => {
    setActiveSuggestionIdx(-1);
  }, [searchQuery]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/colleges?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  const { draft: applicationDraft, setAdmissionOpen } = useApplication();
  const { user, isAuthenticated, logout } = useAuth();
  const { colleges } = useColleges();
  const { courses } = useApiCourses();

  const searchResults = useMemo(() => {
    if (!debouncedQuery.trim()) return { colleges: [], courses: [], blogs: [] };

    const query = debouncedQuery.toLowerCase();

    const filteredColleges = colleges.filter(college =>
      college.name.toLowerCase().includes(query) ||
      (college.city && college.city.toLowerCase().includes(query)) ||
      (college.location && college.location.toLowerCase().includes(query)) ||
      (college.category && college.category.toLowerCase().includes(query))
    ).slice(0, 4);

    const filteredCourses = courses.filter(course =>
      course.title.toLowerCase().includes(query) ||
      course.category.toLowerCase().includes(query)
    ).slice(0, 4);

    const filteredBlogs = blogs.filter(blog =>
      blog.title.toLowerCase().includes(query) ||
      blog.category.toLowerCase().includes(query) ||
      blog.tags.some(tag => tag.toLowerCase().includes(query))
    ).slice(0, 4);

    return { colleges: filteredColleges, courses: filteredCourses, blogs: filteredBlogs };
  }, [debouncedQuery, colleges, courses]);

  const flatSuggestions = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    const list: Array<{ type: "college" | "course" | "blog"; name: string; slug: string; id: any }> = [];
    searchResults.colleges.forEach(c => list.push({ type: "college", name: c.name, slug: c.slug, id: c.id }));
    searchResults.courses.forEach(c => list.push({ type: "course", name: c.title, slug: c.slug, id: c.id }));
    searchResults.blogs.forEach(b => list.push({ type: "blog", name: b.title, slug: b.slug, id: b.id }));
    return list;
  }, [searchResults, debouncedQuery]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (flatSuggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveSuggestionIdx(prev => (prev + 1) % flatSuggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveSuggestionIdx(prev => (prev - 1 + flatSuggestions.length) % flatSuggestions.length);
    } else if (e.key === "Enter") {
      if (activeSuggestionIdx >= 0 && activeSuggestionIdx < flatSuggestions.length) {
        e.preventDefault();
        const selected = flatSuggestions[activeSuggestionIdx];
        const path = selected.type === "college"
          ? `/colleges/${selected.slug}`
          : selected.type === "course"
            ? `/courses/${selected.slug}`
            : `/blog/${selected.slug}`;
        router.push(path);
        setSearchOpen(false);
      }
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);

    window.addEventListener("scroll", handleScroll);

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className={cn(
        "relative z-[9999] w-full transition-all duration-300",
        scrolled && "shadow-md"
      )}
    >
      {/* ===================== TOPBAR ===================== */}

      {/* ===================== TOPBAR ===================== */}

      <div
        className="w-full border-b border-[#13284a]"
        style={{
          background:
            "linear-gradient(90deg, #06142c 0%, #0a1f42 50%, #06142c 100%)",
        }}
      >
        <div className="w-full h-[72px] px-4 md:px-6 relative flex items-center justify-between">

          {/* LEFT : LOGO */}
          <div className="flex-1 flex items-center justify-start z-10">
            <Link href="/" className="flex items-center">
              <Image
                src="/dark_theme_logo2.png"
                alt="College Launcher"
                width={120}
                height={60}
                className="h-[56px] w-auto object-contain"
              />
            </Link>
          </div>

          {/* CENTER : NAV LINKS */}
          <div className="hidden lg:flex items-center justify-center gap-1.5 xl:gap-3 z-10">
            {DEGREE_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={normalizeClassName(`
            h-[36px] lg:h-[38px] xl:h-[42px]
            px-2.5 lg:px-3 xl:px-5
            inline-flex
            items-center
            justify-center
            rounded-[4px]
            border
            border-[#1d3760]
            bg-[#081a36]
            text-[#f3b33d]
            text-[12px] lg:text-[13px] xl:text-[14px]
            font-semibold
            hover:bg-[#10264a]
            transition-all
            whitespace-nowrap
          `)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          {/* RIGHT : SEARCH LOGIN CART */}
          <div className="flex-1 flex items-center justify-end gap-2.5 lg:gap-3 xl:gap-5 z-10">

            {/* SEARCH */}
            <div className="relative" ref={searchRef}>
              <button
                className="text-white/90 hover:text-white transition-all"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="h-[20px] w-[20px]" strokeWidth={2.3} />
              </button>
              {searchOpen && (
                <div className="fixed lg:absolute top-[76px] lg:top-full left-4 right-4 lg:left-auto lg:right-0 mt-2 w-auto lg:w-80 bg-background rounded-lg shadow-lg border border-border p-3 z-50">
                  <form onSubmit={handleSearchSubmit} className="relative">
                    <button
                      type="submit"
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-all"
                      aria-label="Search"
                    >
                      <Search className="h-4 w-4" />
                    </button>
                    <input
                      type="text"
                      placeholder="Search colleges, courses, blogs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={handleKeyDown}
                      className="w-full pl-10 pr-4 py-2 text-sm border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent/20"
                      autoFocus
                    />
                  </form>
                  {searchQuery && (
                    <div className="max-h-96 overflow-y-auto mt-2">
                      {searchResults.colleges.length > 0 && (
                        <div className="mb-2">
                          <p className="text-xs font-semibold text-muted-foreground px-2 py-1">Colleges</p>
                          {searchResults.colleges.map((college, idx) => {
                            const flatIdx = idx;
                            const isFocused = activeSuggestionIdx === flatIdx;
                            return (
                              <Link
                                key={college.id}
                                href={`/colleges/${college.slug}`}
                                className={cn(
                                  "block px-2 py-1.5 text-sm rounded transition-colors cursor-pointer",
                                  isFocused
                                    ? "bg-secondary font-medium text-primary"
                                    : "hover:bg-secondary text-foreground"
                                )}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                }}
                                onClick={() => {
                                  setTimeout(() => {
                                    setSearchOpen(false);
                                    setSearchQuery("");
                                  }, 200);
                                }}
                                onMouseEnter={() => setActiveSuggestionIdx(flatIdx)}
                              >
                                {college.name}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                      {searchResults.courses.length > 0 && (
                        <div className="mb-2">
                          <p className="text-xs font-semibold text-muted-foreground px-2 py-1">Courses</p>
                          {searchResults.courses.map((course, idx) => {
                            const flatIdx = searchResults.colleges.length + idx;
                            const isFocused = activeSuggestionIdx === flatIdx;
                            return (
                              <Link
                                key={course.id}
                                href={`/courses/${course.slug}`}
                                className={cn(
                                  "block px-2 py-1.5 text-sm rounded transition-colors cursor-pointer",
                                  isFocused
                                    ? "bg-secondary font-medium text-primary"
                                    : "hover:bg-secondary text-foreground"
                                )}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                }}
                                onClick={() => {
                                  setTimeout(() => {
                                    setSearchOpen(false);
                                    setSearchQuery("");
                                  }, 200);
                                }}
                                onMouseEnter={() => setActiveSuggestionIdx(flatIdx)}
                              >
                                {course.title}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                      {searchResults.blogs.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground px-2 py-1">Blogs</p>
                          {searchResults.blogs.map((blog, idx) => {
                            const flatIdx = searchResults.colleges.length + searchResults.courses.length + idx;
                            const isFocused = activeSuggestionIdx === flatIdx;
                            return (
                              <Link
                                key={blog.id}
                                href={`/blog/${blog.slug}`}
                                className={cn(
                                  "block px-2 py-1.5 text-sm rounded transition-colors cursor-pointer",
                                  isFocused
                                    ? "bg-secondary font-medium text-primary"
                                    : "hover:bg-secondary text-foreground"
                                )}
                                onMouseDown={(e) => {
                                  e.stopPropagation();
                                }}
                                onClick={() => {
                                  setTimeout(() => {
                                    setSearchOpen(false);
                                    setSearchQuery("");
                                  }, 200);
                                }}
                                onMouseEnter={() => setActiveSuggestionIdx(flatIdx)}
                              >
                                {blog.title}
                              </Link>
                            );
                          })}
                        </div>
                      )}
                      {searchQuery && searchResults.colleges.length === 0 && searchResults.courses.length === 0 && searchResults.blogs.length === 0 && (
                        <p className="px-2 py-3 text-sm text-muted-foreground text-center">No results found</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* LOGIN / PROFILE */}
            {isAuthenticated ? (
              <div className="relative flex items-center" ref={profileRef}>
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-1.5 lg:gap-2 px-2.5 py-1.5 rounded-full hover:bg-white/10 transition-all text-white font-semibold text-xs lg:text-sm whitespace-nowrap"
                >
                  <div className="w-7 h-7 rounded-full bg-[#f59e0b] flex items-center justify-center text-white font-bold text-xs uppercase shadow-md border border-white/20">
                    {user?.name ? user.name.charAt(0) : "U"}
                  </div>
                  <span className="hidden sm:inline text-white max-w-[80px] lg:max-w-[120px] truncate">
                    Hi, {user?.name?.split(" ")[0]}
                  </span>
                  <ChevronDown className={cn("h-3.5 w-3.5 text-white/70 transition-transform duration-200", profileOpen && "rotate-180")} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden py-1">
                    {/* User Info Header */}
                    <div className="px-4 py-2.5 border-b border-gray-100 bg-gray-50/50">
                      <p className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">Signed in as</p>
                      <p className="font-bold text-sm text-gray-800 truncate">{user?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                    </div>
                    
                    {/* Dropdown Options */}
                    <button
                      onClick={() => {
                        setAdmissionOpen(true);
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <GraduationCap className="h-4 w-4 text-gray-400" />
                      <span>Admission Form</span>
                    </button>

                    {user?.role === "student" ? (
                      <a
                        href="https://peru-lapwing-652741.hostingersite.com/"
                        onClick={() => setProfileOpen(false)}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <FileText className="h-4 w-4 text-gray-400" />
                        <span>Track Application</span>
                      </a>
                    ) : (
                      <a
                        href="https://peru-lapwing-652741.hostingersite.com/"
                        onClick={() => setProfileOpen(false)}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <LayoutDashboard className="h-4 w-4 text-gray-400" />
                        <span>My Dashboard</span>
                      </a>
                    )}

                    {/* Logout Option */}
                    <div className="border-t border-gray-100 my-1" />
                    <button
                      onClick={() => {
                        logout();
                        setProfileOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                    >
                      <User className="h-4 w-4 text-red-500" />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login">
                <button
                  className={normalizeClassName(`
              h-[36px] lg:h-[38px] xl:h-[40px]
              px-3 lg:px-4 xl:px-5
              rounded-[4px]
              bg-[#f59e0b]
              hover:bg-[#eb9800]
              text-white
              text-xs lg:text-sm
              font-semibold
              flex
              items-center
              gap-1.5 lg:gap-2
              transition-all
            `)}
                >
                  <User className="h-3.5 w-3.5 lg:h-4 lg:w-4" strokeWidth={2.4} />
                  Login
                </button>
              </Link>
            )}

            {/* CART */}
            <Link
              href="/application/checkout"
              className="relative text-white/90 hover:text-white transition-all"
            >
              <GraduationCap
                className="h-[24px] w-[24px]"
                strokeWidth={2.2}
              />

              {applicationDraft.selectedColleges.length > 0 && (
                <span
                  className={normalizeClassName(`
              absolute
              -top-2
              -right-2
              min-w-[18px]
              h-[18px]
              px-1
              rounded-full
              bg-[#f59e0b]
              text-white
              text-[10px]
              font-bold
              flex
              items-center
              justify-center
            `)}
                >
                  {applicationDraft.selectedColleges.length}
                </span>
              )}
            </Link>

            {/* MOBILE MENU */}
            <button
              className="lg:hidden text-white"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>
      </div>


      {/* ===================== SECOND NAVBAR ===================== */}

      <div
        className={cn(
          "hidden lg:block w-full border-b transition-all duration-300 bg-background overflow-visible",
          scrolled ? "shadow-md" : ""
        )}
        style={{ borderColor: "#e5e7eb" }}
      >
        <div className="max-w-7xl mx-auto px-4 xl:px-6">
          <div className="flex items-center justify-center h-12 xl:h-14 overflow-visible">
            <nav className="flex items-center gap-x-1 lg:gap-x-2 xl:gap-x-4 2xl:gap-x-6 overflow-visible">
              {/* lg */}
              {NAVBAR_ITEMS.slice(0, NAVBAR_LG_VISIBLE).map((item) => {
                const isActive = item.active;
                const Icon = item.icon;

                if (item.hasDropdown && item.dropdownLinks) {
                  return (
                    <div
                      key={item.label}
                      className="xl:hidden relative flex-shrink-0"
                    >
                      <NavDropdown
                        label={item.label}
                        icon={Icon}
                        active={isActive}
                      >
                        {item.dropdownLinks.map((link) => (
                          <Link
                            key={link.label}
                            href={link.href}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary hover:text-foreground transition-colors"
                          >
                            <span>{link.label}</span>
                          </Link>
                        ))}
                      </NavDropdown>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={cn(
                      "xl:hidden flex items-center gap-1.5 px-2 lg:px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap flex-shrink-0",
                      isActive
                        ? "bg-accent text-white hover:bg-accent-hover"
                        : "text-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon className="h-[14px] w-[14px] flex-shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="xl:hidden flex-shrink-0">
                <NavMoreDropdown
                  items={NAVBAR_ITEMS.slice(NAVBAR_LG_VISIBLE)}
                />
              </div>

              {/* xl */}
              {NAVBAR_ITEMS.slice(0, NAVBAR_XL_VISIBLE).map((item) => {
                const isActive = item.active;
                const Icon = item.icon;

                if (item.hasDropdown && item.dropdownLinks) {
                  return (
                    <div
                      key={`xl-${item.label}`}
                      className="hidden xl:block 2xl:hidden relative flex-shrink-0"
                    >
                      <NavDropdown
                        label={item.label}
                        icon={Icon}
                        active={isActive}
                      >
                        {item.dropdownLinks.map((link) => (
                          <Link
                            key={link.label}
                            href={link.href}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary hover:text-foreground transition-colors"
                          >
                            <span>{link.label}</span>
                          </Link>
                        ))}
                      </NavDropdown>
                    </div>
                  );
                }

                return (
                  <Link
                    key={`xl-${item.label}`}
                    href={item.href}
                    className={cn(
                      "hidden xl:flex 2xl:hidden items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap flex-shrink-0",
                      isActive
                        ? "bg-accent text-white hover:bg-accent-hover"
                        : "text-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon className="h-[16px] w-[16px] flex-shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <div className="hidden xl:flex 2xl:hidden flex-shrink-0">
                <NavMoreDropdown
                  items={NAVBAR_ITEMS.slice(NAVBAR_XL_VISIBLE)}
                />
              </div>

              {/* 2xl */}
              {NAVBAR_ITEMS.map((item) => {
                const isActive = item.active;
                const Icon = item.icon;

                if (item.hasDropdown && item.dropdownLinks) {
                  return (
                    <div
                      key={`2xl-${item.label}`}
                      className="hidden 2xl:block relative flex-shrink-0"
                    >
                      <NavDropdown
                        label={item.label}
                        icon={Icon}
                        active={isActive}
                      >
                        {item.dropdownLinks.map((link) => (
                          <Link
                            key={link.label}
                            href={link.href}
                            className="flex items-center gap-3 px-4 py-2.5 text-sm text-foreground hover:bg-secondary hover:text-foreground transition-colors"
                          >
                            <span>{link.label}</span>
                          </Link>
                        ))}
                      </NavDropdown>
                    </div>
                  );
                }

                return (
                  <Link
                    key={`2xl-${item.label}`}
                    href={item.href}
                    className={cn(
                      "hidden 2xl:flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium transition-all whitespace-nowrap flex-shrink-0",
                      isActive
                        ? "bg-accent text-white hover:bg-accent-hover"
                        : "text-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <Icon className="h-[16px] w-[16px] flex-shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      </div>

      {/* ===================== MOBILE MENU ===================== */}

      {mobileMenuOpen && (
        <div className="lg:hidden bg-background border-t border-border shadow-lg z-[9999] relative">
          <nav className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-0.5">
            {NAVBAR_ITEMS.map((item) => (
              <MobileNavItem
                key={item.label}
                item={item}
                onClose={() => setMobileMenuOpen(false)}
              />
            ))}

            <div className="border-t border-border mt-2 pt-3 px-4 flex flex-col gap-2">
              {isAuthenticated ? (
                <div className="flex flex-col gap-2 px-2 py-1">
                  <span className="text-foreground text-sm font-semibold">
                    Hi, {user?.name}
                  </span>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAdmissionOpen(true);
                    }}
                    className="flex items-center gap-2 py-2 text-[#f59e0b] text-sm font-semibold text-left"
                  >
                    Admission Form
                  </button>
                  <a
                    href="https://peru-lapwing-652741.hostingersite.com/"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 py-2 text-primary text-sm font-semibold text-left"
                  >
                    Track Application / Dashboard
                  </a>
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2 py-2 text-red-600 text-sm font-semibold text-left"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                MOBILE_ACTIONS.map(({ label, href, icon: Icon }) => (
                  <Link
                    key={label}
                    href={href}
                    className="flex items-center gap-2 py-2 text-foreground text-sm"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    {label}
                  </Link>
                ))
              )}
            </div>
          </nav>
        </div>
      )}
      <AdmissionPopup />
    </header>
  );
}
