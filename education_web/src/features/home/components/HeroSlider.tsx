"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/services/apiClient";
import { collegeService } from "@/services/college.service";
import { ApplyButton } from "@/features/apply/components/ApplyButton";
import {
  ChevronLeft, ChevronRight, GraduationCap, Building, Calendar,
  BarChart, BookOpen, Users, Award, Globe, Library, Beaker,
  Dumbbell, TreePine, ArrowRight, Flame, Camera
} from "lucide-react";

import AdsBanner from "@/components/common/AdsBanner";
import { getCollegeBannerImage } from "@/utils/collegeImage";

const staticColleges = [
  {
    id: 1,
    title: "GRAPHIC ERA",
    highlight: "DEEMED TO BE UNIVERSITY",
    description: "Premier educational institution in Dehradun offering quality education in engineering, management, and other disciplines with NAAC A+ accreditation.",
    bgImage: "/graphic-era.jpeg",
    universityName: "GRAPHIC ERA",
    aboutTitle: "Building Leaders for Tomorrow",
    aboutDescription: "Graphic Era (Deemed to be University) is committed to academic excellence with modern infrastructure and industry collaborations. Located in the scenic city of Dehradun, we prepare students to excel in their careers.",
    rightImage: "/graphic-era.jpeg",
    features: [
      { icon: Users, title: "Experienced Faculty", desc: "Learn from industry experts and academic leaders." },
      { icon: Building, title: "Modern Infrastructure", desc: "Advanced labs, library & smart classrooms." },
      { icon: Globe, title: "Industry Collaboration", desc: "Strong tie-ups for training & placements." },
      { icon: Award, title: "NAAC A+ Accredited", desc: "Recognized quality education standards." }
    ],
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: "Graphic Era B.Tech Programs" },
      { id: 2, icon: Building, color: "bg-purple-600", title: "Graphic Era Campus Facilities" },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: "Graphic Era Admission 2025" },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: "Graphic Era Placement Stats" },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: "Graphic Era Courses Offered" },
      { id: 6, icon: Award, color: "bg-accent", title: "Graphic Era Rankings 2025" },
    ]
  },
  {
    id: 2,
    title: "DIT DEHRADUN",
    highlight: "ENGINEERING EXCELLENCE",
    description: "Dehradun Institute of Technology is a well-known engineering college in Uttarakhand with experienced faculty and good placement records.",
    bgImage: "/DIT_Dehradun.webp",
    universityName: "DIT DEHRADUN",
    aboutTitle: "Quality Technical Education",
    aboutDescription: "DIT Dehradun focuses on providing quality technical education with emphasis on practical learning and industry exposure. Our experienced faculty ensures students are industry-ready.",
    rightImage: "/DIT_Dehradun.webp",
    features: [
      { icon: Library, title: "Digital Library", desc: "Extensive collection of resources." },
      { icon: Users, title: "10000+ Alumni", desc: "Strong alumni network." },
      { icon: Award, title: "Good Placements", desc: "Top recruiters visit campus." },
      { icon: TreePine, title: "Green Campus", desc: "Eco-friendly environment." }
    ],
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: "DIT B.Tech Admission 2025" },
      { id: 2, icon: Building, color: "bg-purple-600", title: "DIT Infrastructure" },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: "DIT Important Dates" },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: "DIT Placement Statistics" },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: "DIT Courses & Fees" },
      { id: 6, icon: Award, color: "bg-accent", title: "DIT Rankings 2025" },
    ]
  },
  {
    id: 3,
    title: "UTTARANCHAL UNIVERSITY",
    highlight: "PREMIER UNIVERSITY",
    description: "Uttaranchal University in Dehradun offers diverse programs in engineering, management, law, agriculture with NAAC A+ grade and modern facilities.",
    bgImage: "/Uttaranchal_University.png",
    universityName: "UTTARANCHAL UNIVERSITY",
    aboutTitle: "Multidisciplinary Excellence",
    aboutDescription: "Uttaranchal University provides comprehensive education across multiple disciplines. With NAAC A+ grade, we ensure quality education and holistic development of students.",
    rightImage: "/Uttaranchal_University.png",
    features: [
      { icon: Beaker, title: "Research Centers", desc: "10+ specialized research centers." },
      { icon: Users, title: "15000+ Students", desc: "Diverse student community." },
      { icon: Award, title: "NAAC A+ Grade", desc: "Recognized excellence." },
      { icon: Globe, title: "International Tie-ups", desc: "Global partnerships." }
    ],
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: "UU Admission 2025" },
      { id: 2, icon: Building, color: "bg-purple-600", title: "UU Campus Tour" },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: "UU Academic Calendar" },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: "UU Placement Report" },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: "UU Courses Offered" },
      { id: 6, icon: Award, color: "bg-accent", title: "UU NIRF Ranking" },
    ]
  },
  {
    id: 4,
    title: "SHIVALIK COLLEGE",
    highlight: "QUALITY EDUCATION",
    description: "Shivalik College of Engineering and Technology in Dehradun offers quality technical education with emphasis on practical learning and industry exposure.",
    bgImage: "/Shivalik_College.jpg",
    universityName: "SHIVALIK COLLEGE",
    aboutTitle: "Empowering Future Engineers",
    aboutDescription: "Shivalik College is committed to providing quality engineering education with modern infrastructure and experienced faculty. We focus on making students industry-ready.",
    rightImage: "/Shivalik_College.jpg",
    features: [
      { icon: Library, title: "Computer Labs", desc: "Advanced computing facilities." },
      { icon: Users, title: "Expert Faculty", desc: "Experienced teaching staff." },
      { icon: Award, title: "Placement Support", desc: "Career guidance provided." },
      { icon: Dumbbell, title: "Sports Facilities", desc: "Indoor and outdoor games." }
    ],
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: "Shivalik Admission 2025" },
      { id: 2, icon: Building, color: "bg-purple-600", title: "Shivalik Campus" },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: "Shivalik Events" },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: "Shivalik Results" },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: "Shivalik Courses" },
      { id: 6, icon: Award, color: "bg-accent", title: "Shivalik Reviews" },
    ]
  },
  {
    id: 5,
    title: "TULA'S INSTITUTE",
    highlight: "ENGINEERING & MANAGEMENT",
    description: "Tula's Institute is a premier engineering and management college in Dehradun known for academic excellence and modern infrastructure.",
    bgImage: "/Tula_Institute.webp",
    universityName: "TULA'S INSTITUTE",
    aboutTitle: "Excellence in Education",
    aboutDescription: "Tula's Institute offers quality education in engineering and management with modern facilities, experienced faculty, and good placement records.",
    rightImage: "/Tula_Institute.webp",
    features: [
      { icon: Beaker, title: "Digital Classrooms", desc: "Smart learning environment." },
      { icon: Users, title: "12000+ Students", desc: "Large student base." },
      { icon: Award, title: "NAAC A Grade", desc: "Quality certified." },
      { icon: Globe, title: "Top Recruiters", desc: "Leading company visits." }
    ],
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: "Tula's B.Tech Programs" },
      { id: 2, icon: Building, color: "bg-purple-600", title: "Tula's Infrastructure" },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: "Tula's Admission Dates" },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: "Tula's Placement Stats" },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: "Tula's Courses" },
      { id: 6, icon: Award, color: "bg-accent", title: "Tula's Rankings" },
    ]
  },
  {
    id: 6,
    title: "JBIT COLLEGE",
    highlight: "TECHNICAL EDUCATION",
    description: "JB Institute of Technology in Dehradun is a recognized engineering college offering quality technical education with strong industry connections.",
    bgImage: "/JBIT_College.jpeg",
    universityName: "JBIT COLLEGE",
    aboutTitle: "Quality Technical Education",
    aboutDescription: "JBIT College provides comprehensive technical education with modern labs, experienced faculty, and good placement support for students.",
    rightImage: "/JBIT_College.jpeg",
    features: [
      { icon: Library, title: "Computer Labs", desc: "Latest technology setup." },
      { icon: Users, title: "Expert Faculty", desc: "Industry experienced teachers." },
      { icon: Award, title: "Placement Support", desc: "Career guidance." },
      { icon: Dumbbell, title: "Transport Facility", desc: "Easy connectivity." }
    ],
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: "JBIT Admission 2025" },
      { id: 2, icon: Building, color: "bg-purple-600", title: "JBIT Campus Life" },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: "JBIT Important Dates" },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: "JBIT Placement Stats" },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: "JBIT Courses" },
      { id: 6, icon: Award, color: "bg-accent", title: "JBIT Reviews" },
    ]
  },
];

/* ─────────────────────────────────────────────────────────────
   Ticker: each item individually animates bottom → top
   ───────────────────────────────────────────────────────────── */
function TrendingTicker({
  items,
  activeIdx,
  onSelect,
}: {
  items: any[];
  activeIdx: number;
  onSelect: (idx: number) => void;
}) {

  return (
    <div
      className="flex flex-col h-full rounded-2xl overflow-hidden w-full box-border"
      style={{
        background: "rgba(255,255,255,0.97)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.16)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-2 flex-shrink-0 border-b border-border">
        <Flame size={15} className="text-accent" />
        <span className="font-bold text-foreground text-xs">Trending Now</span>
      </div>

      {/* Static list — active row highlighted */}
      <div className="flex-1 overflow-hidden flex flex-col divide-y divide-border">
        {items.map((item, idx) => (
          <div
            key={item.id}
            onClick={() => onSelect(idx)}
            className="flex items-center gap-2 px-3 py-1.5 cursor-pointer transition-colors group"
            style={{
              background: idx === activeIdx ? "rgba(245,166,35,0.07)" : "transparent",
              borderLeft: idx === activeIdx ? "3px solid #F5A623" : "3px solid transparent",
            }}
          >
            <div className={`flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center ${item.color}`}>
              <item.icon size={12} className="text-white" />
            </div>
            <span
              className="text-foreground leading-snug flex-1 line-clamp-2"
              style={{
                fontSize: "0.68rem",
                fontWeight: idx === activeIdx ? 600 : 400,
              }}
            >
              {item.title}
            </span>
            <ArrowRight
              size={11}
              className="flex-shrink-0 transition-colors"
              style={{ color: idx === activeIdx ? "#F5A623" : "#9CA3AF" }}
            />
          </div>
        ))}
      </div>

      {/* Animated banner — bottom ticker */}
      <div
        className="flex-shrink-0 border-t border-border overflow-hidden relative"
        style={{ height: "38px" }}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={`ticker-${activeIdx}`}
            initial={{ y: 38, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -38, opacity: 0 }}
            transition={{ duration: 0.36, ease: "easeInOut" }}
            className="absolute inset-0 flex items-center gap-2 px-3"
            style={{ background: "rgba(245,166,35,0.09)" }}
          >
            <div
              className={`flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center ${items[activeIdx].color}`}
            >
              {(() => {
                const Icon = items[activeIdx].icon;
                return <Icon size={12} className="text-white" />;
              })()}
            </div>
            <span
              className="text-foreground line-clamp-2 flex-1 font-semibold"
              style={{ fontSize: "0.68rem" }}
            >
              {items[activeIdx].title}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Main HeroSlider export
   ───────────────────────────────────────────────────────────── */
const FALLBACK_CAMPUS_IMAGES = [
  "/graphic-era.jpeg",
  "/DIT_Dehradun.webp",
  "/Uttaranchal_University.png",
  "/Shivalik_College.jpg",
  "/Tula_Institute.webp",
  "/JBIT_College.jpeg",
  "/IIT_Delhi.webp",
  "/IIT_Bombay.webp",
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1600&h=900&fit=crop",
  "https://images.unsplash.com/photo-1562774053-701939374585?w=1600&h=900&fit=crop",
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&h=900&fit=crop",
  "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1600&h=900&fit=crop"
];

const mapDbCollegeToSlider = (coll: any) => {
  const safeId = (raw: any): number => {
    const str = String(raw ?? "");
    const hex = str.replace(/[^0-9a-fA-F]/g, "").slice(-8);
    const parsed = parseInt(hex, 16);
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const getFallbackImage = (name: string) => {
    const n = (name || "").toLowerCase();
    if (n.includes("graphic")) return "/graphic-era.jpeg";
    if (n.includes("dit")) return "/DIT_Dehradun.webp";
    if (n.includes("uttaranchal")) return "/Uttaranchal_University.png";
    if (n.includes("shivalik")) return "/Shivalik_College.jpg";
    if (n.includes("tula")) return "/Tula_Institute.webp";
    if (n.includes("jbit")) return "/JBIT_College.jpeg";
    if (n.includes("upes") || n.includes("law")) return "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1600&h=900&fit=crop";
    if (n.includes("doon")) return "https://images.unsplash.com/photo-1562774053-701939374585?w=1600&h=900&fit=crop";

    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % FALLBACK_CAMPUS_IMAGES.length;
    return FALLBACK_CAMPUS_IMAGES[index];
  };

  const finalImage = getCollegeBannerImage(coll);

  const featuresList = [
    { icon: Users, title: "Experienced Faculty", desc: "Learn from industry experts and academic leaders." },
    { icon: Building, title: "Modern Infrastructure", desc: "Advanced labs, library & smart classrooms." },
    { icon: Globe, title: "Industry Collaboration", desc: "Strong tie-ups for training & placements." },
    { icon: Award, title: "NAAC A+ Accredited", desc: "Recognized quality education standards." }
  ];

  if (coll.facilities && coll.facilities.length > 0) {
    featuresList[1] = {
      icon: Building,
      title: "Campus Facilities",
      desc: coll.facilities.slice(0, 3).join(", ") + " & more."
    };
  }

  if (coll.highlights && coll.highlights.length > 0) {
    featuresList[3] = {
      icon: Award,
      title: "Highlights",
      desc: coll.highlights.slice(0, 3).join(", ")
    };
  } else if (coll.accreditation && coll.accreditation.length > 0) {
    featuresList[3] = {
      icon: Award,
      title: "Accreditation",
      desc: coll.accreditation.slice(0, 3).join(", ")
    };
  }

  const nameUpper = (coll.name || "").toUpperCase();
  const city = coll.location?.city || "Dehradun";
  const typeLabel = coll.type === "public" || coll.type === "government" ? "GOVERNMENT UNIVERSITY" : "PRIVATE UNIVERSITY";

  return {
    id: safeId(coll._id),
    mongoId: coll._id,
    slug: coll.slug || coll.name.toLowerCase().replace(/\s+/g, '-'),
    title: nameUpper,
    highlight: coll.type === "deemed" ? "DEEMED TO BE UNIVERSITY" : typeLabel,
    description: coll.description || `Premier educational institution in ${city} offering quality education.`,
    bgImage: finalImage,
    universityName: nameUpper,
    aboutTitle: `Welcome to ${coll.name}`,
    aboutDescription: coll.description || `${coll.name} is committed to academic excellence with modern infrastructure and industry collaborations.`,
    rightImage: finalImage,
    features: featuresList,
    trendingItems: [
      { id: 1, icon: GraduationCap, color: "bg-green-500", title: `${coll.name} Admission 2026` },
      { id: 2, icon: Building, color: "bg-purple-600", title: `${coll.name} Campus Life` },
      { id: 3, icon: Calendar, color: "bg-yellow-500", title: `${coll.name} Important Dates` },
      { id: 4, icon: BarChart, color: "bg-primary-500", title: `${coll.name} Placements ${coll.placementPercentage || 90}%` },
      { id: 5, icon: BookOpen, color: "bg-red-500", title: `${coll.name} Courses Offered` },
      { id: 6, icon: Award, color: "bg-accent", title: `${coll.name} NIRF Rank #${coll.nirfRanking || coll.ranking || 'N/A'}` },
    ]
  };
};


function getAdImgUrl(url?: string): string {
  if (!url || typeof url !== "string" || !url.trim()) return "";
  const trimmed = url.trim();
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://") || trimmed.startsWith("data:")) return trimmed;
  if (trimmed.startsWith("/uploads/") || trimmed.startsWith("uploads/")) {
    const backendBase = (
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://lightseagreen-deer-821963.hostingersite.com/api"
        : "http://localhost:5000/api")
    ).replace(/\/api\/?$/, "");
    return `${backendBase}${trimmed.startsWith('/') ? '' : '/'}${trimmed}`;
  }
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

export function HeroSlider() {
  const { data: collegesRes } = useQuery({
    queryKey: ["home-slider-colleges"],
    queryFn: () => collegeService.getColleges({ limit: 6 }),
  });

  const activeColleges = useMemo(() => {
    let fetched = collegesRes?.data?.data;
    if (fetched && fetched.length > 0) {
      let mapped = fetched.map((coll: any) => mapDbCollegeToSlider(coll));
      // Ensure exactly 6 banners
      if (mapped.length < 6) {
        const needed = 6 - mapped.length;
        mapped = [...mapped, ...staticColleges.slice(0, needed)];
      }
      return mapped.slice(0, 6);
    }
    return staticColleges;
  }, [collegesRes]);

  const [currentSlide, setCurrentSlide] = useState(0);
  const SLIDER_H = 460;

  const nextSlide = useCallback(() => setCurrentSlide((p) => (p + 1) % activeColleges.length), [activeColleges.length]);
  const prevSlide = useCallback(() => setCurrentSlide((p) => (p - 1 + activeColleges.length) % activeColleges.length), [activeColleges.length]);

  useEffect(() => {
    const t = setInterval(nextSlide, 5000);
    return () => clearInterval(t);
  }, [nextSlide]);

  useEffect(() => {
    if (currentSlide >= activeColleges.length) {
      setCurrentSlide(0);
    }
  }, [activeColleges.length, currentSlide]);

  const { data: generalData } = useQuery({
    queryKey: ["public-general-settings"],
    queryFn: async () => {
      try {
        const res = await apiClient.get("/public/settings/general");
        return res.data?.data;
      } catch (e) {
        return null;
      }
    }
  });
  const college = activeColleges[currentSlide] || activeColleges[0] || staticColleges[0];

  return (
    <div className="w-full font-sans overflow-hidden box-border px-0 md:px-6 lg:px-8">

      {/* ══════════════════════════════════════════
          HERO SLIDER TOP AD BANNER (250px Height)
      ══════════════════════════════════════════ */}
      <div className="w-full mb-3 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm border border-border bg-slate-900/5 dark:bg-white/5">
        <Link href={generalData?.heroTopAdUrl || "/colleges"} className="block w-full group relative overflow-hidden">
          {generalData?.heroTopAdImg ? (
            <div className="w-full h-[120px] sm:h-[160px] md:h-[200px] lg:h-[230px] xl:h-[250px] relative">
              <img
                src={getAdImgUrl(generalData.heroTopAdImg)}
                alt="Hero Top Ad"
                className="w-full h-full object-cover group-hover:scale-[1.008] transition-transform duration-300"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            </div>
          ) : (
            <div className="w-full h-[120px] sm:h-[160px] md:h-[200px] lg:h-[230px] xl:h-[250px] bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 flex flex-col sm:flex-row items-center justify-between px-6 sm:px-10 py-4 text-white relative gap-4">
              <div className="flex items-center gap-4 z-10">
                <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center flex-shrink-0">
                  <Flame className="w-6 h-6 sm:w-7 sm:h-7 text-amber-400 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-400 text-slate-950 font-black text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                      ADMISSION 2026
                    </span>
                    <span className="text-amber-300 text-xs sm:text-sm font-semibold hidden sm:inline">Special University Offers</span>
                  </div>
                  <h3 className="text-white font-bold text-base sm:text-xl md:text-2xl leading-snug mt-1">
                    Explore Top Ranked Engineering, Medical & Management Colleges
                  </h3>
                  <p className="text-gray-300 text-xs sm:text-sm mt-0.5 hidden md:block">
                    Get up to 100% scholarship on merit and direct admission assistance.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs sm:text-sm transition-all shadow-lg flex-shrink-0 z-10">
                <span>Apply Now</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          )}
        </Link>
      </div>

      {/* ══════════════════════════════════════════
          HERO: col-10 slider | col-2 trending
      ══════════════════════════════════════════ */}
      <div
        className="w-full flex flex-col md:flex-row gap-3"
        style={{ minHeight: `${SLIDER_H}px` }}
      >
        {/* Slider — full width on mobile, 83.33% on desktop */}
        <div
          className="relative overflow-hidden w-full md:flex-1 rounded-none md:rounded-[16px]"
          style={{ minHeight: `${SLIDER_H}px` }}
        >
          {/* BG image */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`bg-${currentSlide}`}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55 }}
              className="absolute inset-0 overflow-hidden"
            >
              <img
                src={college.bgImage || "/graphic-era.jpeg"}
                alt={college.universityName || "College Campus"}
                className="w-full h-full object-cover object-[center_35%] absolute inset-0"
                onError={(e) => {
                  const target = e.currentTarget;
                  target.srcset = "";
                  if (target.src !== window.location.origin + "/graphic-era.jpeg") {
                    target.src = "/graphic-era.jpeg";
                  }
                }}
              />
            </motion.div>
          </AnimatePresence>

          {/* Overlay */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg,rgba(10,20,50,0.93) 0%,rgba(10,20,50,0.78) 44%,rgba(10,20,50,0.22) 72%,rgba(10,20,50,0.04) 100%)",
            }}
          />

          {/* Content */}
          <div className="relative z-10 flex items-center h-full px-6 md:px-10 lg:px-14 py-10 md:py-0" style={{ minHeight: `${SLIDER_H}px` }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`txt-${currentSlide}`}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.46 }}
              >
                {/* University Name Badge */}
                <div className="flex items-center gap-2 mb-3">
                  <div
                    className="flex items-center gap-2 px-3 py-1 rounded-full"
                    style={{ background: "rgba(245,166,35,0.18)", border: "1px solid rgba(245,166,35,0.45)" }}
                  >
                    <GraduationCap size={13} style={{ color: "#F5A623" }} />
                    <span
                      className="font-bold tracking-wider uppercase"
                      style={{ color: "#F5A623", fontSize: "0.65rem", letterSpacing: "0.08em" }}
                    >
                      {college.universityName}
                    </span>
                  </div>
                </div>

                <h1
                  className="font-extrabold leading-tight mb-2"
                  style={{ fontSize: "clamp(1.2rem, 2.3vw, 2.2rem)" }}
                >
                  <span className="text-white block">{college.title}</span>
                  <span className="block" style={{ color: "#F5A623" }}>{college.highlight}</span>
                </h1>
                <p
                  className="text-white/85 mb-4 max-w-lg line-clamp-2 text-xs sm:text-sm"
                  style={{
                    fontSize: "clamp(0.8rem,1.25vw,0.98rem)",
                    lineHeight: 1.65,
                    display: "-webkit-box",
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden"
                  }}
                >
                  {college.description}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link href={`/colleges/${college.slug}`}>
                    <button
                      className="font-bold px-5 py-2 md:px-6 md:py-2.5 rounded-lg text-xs sm:text-sm transition-all hover:opacity-90 active:scale-95"
                      style={{ background: "#F5A623", color: "#1a1a1a" }}
                    >
                      Explore Colleges
                    </button>
                  </Link>
                  <ApplyButton
                    college={{
                      id: college.id,
                      slug: college.universityName.toLowerCase().replace(/\s+/g, '-'),
                      name: college.universityName,
                      description: college.aboutDescription,
                      location: "Dehradun, Uttarakhand",
                      city: "Dehradun",
                      state: "Uttarakhand",
                      country: "India",
                      type: "Private",
                      category: "Engineering",
                      founded: 1993,
                      students: 12000,
                      internationalStudents: 500,
                      courses: 60,
                      rating: 4.3,
                      ranking: 50,
                      reviews: 2500,
                      facilities: ["Library", "Hostels", "Sports"],
                      highlights: ["Quality Education", "Good Placements"],
                      admissionRequirements: ["JEE Main", "UKSEE"],
                      applicationDeadline: "July 15",
                      tuitionFee: { domestic: "₹1,00,000/year", international: "₹2,50,000/year" },
                      image: college.bgImage,
                      shortDescription: college.description,
                    }}
                    size="sm"
                    variant="white-outline"
                    className="!h-auto !py-2 md:!py-2.5 !px-5 md:!px-6 !text-xs sm:!text-sm !font-bold !rounded-lg"
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Prev / Next - Hidden on mobile, visible on md+ */}
          <button
            onClick={prevSlide}
            className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center hover:bg-white/20 transition-all hidden md:flex"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.22)" }}
          >
            <ChevronLeft size={16} className="md:w-5 md:h-5 text-white" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-2 md:right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center hover:bg-white/20 transition-all hidden md:flex"
            style={{ background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.22)" }}
          >
            <ChevronRight size={16} className="md:w-5 md:h-5 text-white" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 md:bottom-5">
            {activeColleges.map((_: any, i: number) => (
              <button
                key={i}
                onClick={() => setCurrentSlide(i)}
                className="rounded-full transition-all"
                style={{
                  width: i === currentSlide ? "28px" : "10px",
                  height: "10px",
                  background: i === currentSlide ? "#F5A623" : "rgba(255,255,255,0.45)",
                }}
              />
            ))}
          </div>
        </div>

        {/* Trending ticker — full width on mobile, fixed width on desktop */}
        <div
          className="w-full md:w-48 lg:w-56 xl:w-64 flex-shrink-0 px-6 md:px-0 h-auto md:h-[460px]"
        >
          <TrendingTicker
            items={activeColleges.map((c: any, i: number) => ({
              id: c.id || `col-${i}`,
              title: c.universityName || c.title || c.name,
              icon: Building,
              color: ["bg-green-500", "bg-purple-600", "bg-yellow-500", "bg-primary-500", "bg-red-500", "bg-accent"][i % 6]
            }))}
            activeIdx={currentSlide}
            onSelect={(idx) => setCurrentSlide(idx)}
          />
        </div>
      </div>

      <AdsBanner />

      {/* ══════════════════════════════════════════
          ABOUT: 3-equal-column layout — Premium
      ══════════════════════════════════════════ */}
      <div className="w-full container mx-auto pt-8 pb-8 px-6 md:px-0">
        <AnimatePresence mode="wait">
          <motion.div
            key={`about-${currentSlide}`}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.42 }}
            className="flex flex-col lg:flex-row items-stretch gap-6 lg:gap-8"
          >
            {/* COL 1: Title + Desc + Button */}
            <div className="flex flex-col justify-center w-full lg:w-1/3">
              <p
                className="text-xs font-bold tracking-widest mb-3 uppercase"
                style={{ color: "#9CA3AF" }}
              >
                ABOUT {college.universityName}
              </p>
              <h2
                className="font-extrabold mb-4 leading-tight"
                style={{ fontSize: "clamp(1.15rem,1.9vw,1.65rem)", color: "#0F172A" }}
              >
                {college.aboutTitle}
              </h2>
              <p
                className="text-muted-foreground mb-7 text-sm leading-relaxed line-clamp-4"
                style={{
                  display: "-webkit-box",
                  WebkitLineClamp: 4,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden"
                }}
              >
                {college.aboutDescription}
              </p>
              <div>
                <Link href={`/colleges/${college.slug}`}>
                  <button
                    className="font-bold px-7 py-3 rounded-xl text-sm text-white transition-all hover:shadow-lg active:scale-95"
                    style={{ background: "#0F172A", boxShadow: "0 4px 14px rgba(15,23,42,0.25)" }}
                  >
                    Read More
                  </button>
                </Link>
              </div>
            </div>

            {/* COL 2: Features 2×2 — premium icons like screenshot 2 */}
            <div className="flex flex-col justify-center w-full lg:w-1/3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-x-8 gap-y-7">
                {college.features.map((f: any, i: number) => (
                  <div key={i} className="flex items-start gap-4">
                    <div
                      className="flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center"
                      style={{
                        background: "linear-gradient(135deg, #EFF6FF 0%, #DBEAFE 100%)",
                        boxShadow: "0 2px 8px rgba(30,58,95,0.10)"
                      }}
                    >
                      <f.icon size={22} style={{ color: "#1E3A5F" }} strokeWidth={1.8} />
                    </div>
                    <div>
                      <p className="font-bold text-sm mb-1" style={{ color: "#0F172A" }}>{f.title}</p>
                      <p className="text-muted-foreground text-xs leading-snug">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* COL 3: Image card */}
            <div
              className="flex flex-col justify-center w-full lg:w-1/3 rounded-2xl overflow-hidden"
              style={{ boxShadow: "0 8px 32px rgba(0,0,0,0.14)", minHeight: "240px" }}
            >
              <div className="relative overflow-hidden w-full h-full" style={{ minHeight: "240px" }}>
                <AnimatePresence mode="wait">
                  <div className="relative w-full h-[260px]">
                    <img
                      key={`img-${currentSlide}`}
                      src={college.bgImage || "/graphic-era.jpeg"}
                      alt={college.universityName || "College"}
                      className="w-full h-full object-cover absolute inset-0"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.srcset = "";
                        if (target.src !== window.location.origin + "/graphic-era.jpeg") {
                          target.src = "/graphic-era.jpeg";
                        }
                      }}
                    />
                  </div>
                </AnimatePresence>
                <div className="absolute bottom-3 right-3">
                  <button
                    className="flex items-center gap-2 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all hover:opacity-90"
                    style={{
                      background: "rgba(10,20,50,0.80)",
                      backdropFilter: "blur(8px)",
                      border: "1px solid rgba(255,255,255,0.15)"
                    }}
                  >
                    <Camera size={13} />
                    Virtual Tour
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
