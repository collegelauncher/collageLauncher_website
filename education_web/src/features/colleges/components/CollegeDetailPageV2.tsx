"use client";
import HeroTopAdBanner from "@/components/common/HeroTopAdBanner";
import AdsBanner from "@/components/common/AdsBanner";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { collegeService } from "@/services/college.service";
import {
  MapPin, Star, Download, Building, CheckCircle2,
  ChevronDown, ChevronUp, Users, Calendar,
  Trophy, BookOpen, Clock, Wifi, Coffee, Library, Dumbbell, ChevronRight,
  Globe, Mail, Phone, ExternalLink, Award, GraduationCap
} from "lucide-react";
import { useToast } from "@/components/ui/Toast";
import apiClient from "@/services/apiClient";
import SidebarAdsBanner from "@/components/common/SidebarAdsBanner";
import { ApplyButton } from "@/features/apply/components/ApplyButton";
import { getOutboundCollegeUrl } from "@/lib/utils";
import { getCollegeBannerImage } from "@/utils/collegeImage";

export function CollegeDetailComponent({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [activeTab, setActiveTab] = useState("info");
  const [leadForm, setLeadForm] = useState({ name: "", email: "", phone: "", courseInterest: "" });
  const [leadLoading, setLeadLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { showToast } = useToast();

  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const { data: dbCollegeRes, isLoading } = useQuery({
    queryKey: ["college-detail", slug],
    queryFn: () => collegeService.getCollegeDetail(slug),
    enabled: !!slug,
  });

  const college = dbCollegeRes?.data;
  const resolvedCollege = college ? { ...college, id: college._id || college.id } : null;

  const collegeState = college?.state || college?.location?.state;
  const { data: similarCollegesRes } = useQuery({
    queryKey: ["similar-colleges", collegeState, college?._id],
    queryFn: () => collegeService.getColleges({ state: collegeState, limit: 10 } as any),
    enabled: !!college,
  });

  const fetchedColleges = similarCollegesRes?.data?.data || [];
  const similarColleges = fetchedColleges
    .filter((c: any) => c._id !== college?._id && c.slug !== college?.slug)
    .slice(0, 3);

  const { data: topCollegesRes } = useQuery({
    queryKey: ["top-live-application-colleges"],
    queryFn: () => collegeService.getColleges({ limit: 12 }),
  });

  const allTopColleges = topCollegesRes?.data?.data || [];
  const liveApplicationColleges = (allTopColleges.length > 0 ? allTopColleges : fetchedColleges)
    .filter((c: any) => c._id !== college?._id && c.slug !== college?.slug)
    .slice(0, 4);

  const formatCollegeFee = (col: any) => {
    if (col.courses && Array.isArray(col.courses) && col.courses.length > 0) {
      const validFees = col.courses
        .map((x: any) => x.fees)
        .filter((f: any) => typeof f === "number" && f > 0);
      if (validFees.length > 0) {
        const minFee = Math.min(...validFees);
        if (minFee >= 100000) {
          return `₹${(minFee / 100000).toFixed(2)} LPA`;
        }
        return `₹${minFee.toLocaleString()}/yr`;
      }
    }
    if (col.tuitionFee?.domestic) return col.tuitionFee.domestic;
    return "₹1.50 LPA";
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadLoading(true);
    try {
      await apiClient.post("/public/leads", {
        ...leadForm,
        collegeName: college?.name,
        collegeInterest: [college?.name],
        source: "college_profile_page_v2",
      });
      showToast("Thank you! Our counselor will contact you soon.", "success");
      setLeadForm({ name: "", email: "", phone: "", courseInterest: "" });
    } catch (err) {
      showToast("Failed to submit enquiry.", "error");
    } finally {
      setLeadLoading(false);
    }
  };

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    const element = document.getElementById(id);
    if (element) {
      const y = element.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin h-8 w-8 border-4 border-[#1c4ecb] border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (!college) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <h1 className="text-2xl font-bold text-gray-700">College not found</h1>
      </div>
    );
  }

  const currentYear = new Date().getFullYear();

  const tabs = [
    { id: "info", label: "Info" },
    { id: "courses", label: "Courses & Fees" },
    ...(college.applicationProcess?.length > 0 || college.entranceExamsAccepted?.length > 0 ? [{ id: "admissions", label: "Admissions" }] : []),
    ...(college.placementPercentage || college.averagePackage || college.topRecruiters?.length > 0 ? [{ id: "placements", label: "Placements" }] : []),
    ...(college.cutoffs?.length > 0 ? [{ id: "cutoffs", label: "Cutoffs" }] : []),
    ...(college.scholarships?.length > 0 ? [{ id: "scholarships", label: "Scholarships" }] : []),
    ...(college.facilities?.length > 0 ? [{ id: "facilities", label: "Facilities" }] : []),
    { id: "reviews", label: "Reviews" },
    ...(college.gallery?.length > 0 ? [{ id: "gallery", label: "Gallery" }] : []),
  ];

  return (
    <div className="bg-[#f0f2f5] min-h-screen pb-16 font-sans text-gray-800">
      {/* HERO SECTION */}
      {/* TOP SLIDER AD BANNER ABOVE COLLEGE HEADER */}
      <div className="max-w-[1280px] mx-auto px-2 sm:px-4 md:px-8 pt-2 pb-0.5">
        <HeroTopAdBanner />
      </div>
      <header className="relative bg-white border-b border-gray-200">
        <div className="h-[280px] sm:h-[300px] md:h-[320px] lg:h-[330px] w-full relative overflow-hidden bg-gray-900">
          <img
            src={getCollegeBannerImage(college)}
            alt={college.name}
            className="absolute inset-0 w-full h-full object-cover"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = "/graphic-era.jpeg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10" />
          <div className="absolute bottom-0 left-0 w-full p-4 md:p-5 lg:p-6">
            <div className="max-w-[1280px] mx-auto flex flex-col md:flex-row items-start md:items-end justify-between gap-5">
              <div className="flex items-start md:items-end gap-4 md:gap-5 flex-1 min-w-0">
                <div className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-2xl bg-white shadow-2xl shrink-0 overflow-hidden border-2 sm:border-4 border-white flex items-center justify-center relative z-10">
                  {college.logo ? (
                    <img
                      src={college.logo}
                      alt={`${college.name} Logo`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.onerror = null;
                        target.style.display = "none";
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-blue-50 text-[#1c4ecb] font-black text-2xl md:text-3xl flex items-center justify-center">
                      {college.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                </div>
                <div className="flex-1 text-white pb-0.5 min-w-0">
                  <h1 className="text-xl md:text-3xl lg:text-4xl font-black mb-1.5 text-white leading-tight drop-shadow-md">{college.name}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-xs md:text-sm font-medium text-gray-200">
                    <div className="flex items-center gap-1"><MapPin className="text-[#f47d21] w-4 h-4 shrink-0" />{college.location?.city || college.city}, {college.location?.state || college.state}</div>
                    <div className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded backdrop-blur-sm">
                      <Star className="text-yellow-400 w-3.5 h-3.5 fill-yellow-400 shrink-0" />
                      <span className="font-bold text-white text-xs md:text-sm">{college.overallRating || 4.0} / 5</span>
                    </div>
                    {college.type && <span className="capitalize bg-[#1c4ecb]/80 px-2 py-0.5 rounded text-xs">{college.type}</span>}
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-2.5">
                    {resolvedCollege && <ApplyButton college={resolvedCollege} className="!py-2 px-4 shadow-lg text-xs md:text-sm font-bold" />}
                    <button onClick={() => setIsModalOpen(true)} className="flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 px-4 py-2 rounded-lg font-bold text-xs md:text-sm transition-colors shadow-lg">
                      <Download className="text-[#1c4ecb] w-4 h-4" /> Brochure
                    </button>
                    {college.website && (
                      <a
                        href={getOutboundCollegeUrl(college.website, college.slug || slug)}
                        target="_blank"
                        rel="noopener"
                        className="flex items-center justify-center gap-1.5 bg-[#0b3658] hover:bg-[#104b79] text-white px-4 py-2 rounded-lg font-bold text-xs md:text-sm transition-colors shadow-lg border border-white/20"
                      >
                        <Globe className="w-4 h-4 text-blue-300" /> Website <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
              <div className="hidden md:block w-[230px] lg:w-[260px] h-[240px] shrink-0 bg-white/10 backdrop-blur-md p-1.5 rounded-xl border border-white/20 self-end">
                <SidebarAdsBanner slot="college" compact={true} />
              </div>
            </div>
          </div>
        </div>

        {/* STICKY NAV */}
        <div className="sticky top-[56px] z-40 bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-[1280px] mx-auto px-4 md:px-8">
            <nav className="flex overflow-x-auto hide-scrollbar gap-1 sm:gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => scrollToSection(tab.id)}
                  className={`whitespace-nowrap px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors ${activeTab === tab.id ? "border-[#1c4ecb] text-[#1c4ecb]" : "border-transparent text-gray-600 hover:text-[#1c4ecb]"}`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div >
        <div className="max-w-[1280px] mx-auto px-4 md:px-8 mt-4"><AdsBanner slot="college" /></div>
      </header >

      {/* MAIN CONTENT */}
      < main className="max-w-[1280px] mx-auto px-4 md:px-8 py-8 flex flex-col lg:flex-row gap-8" >

        {/* 70% LEFT COLUMN */}
        < div className="w-full lg:w-[70%] space-y-6" >
          {/* OVERVIEW SECTION */}
          {
            college.description && (
              <section id="overview" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">About {college.name}</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {college.description}
                </div>
              </section>
            )
          }

          {/* INFO SECTION (HIGHLIGHTS TABLE) */}
          <section id="info" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
            <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
              <h2 className="text-base font-bold text-gray-800">{college.name} Highlights {currentYear}</h2>
            </div>
            <div className="p-0">
              <table className="w-full text-left text-sm">
                <tbody>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                      <Building className="w-5 h-5 text-gray-400" /> Institution Type
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-900 capitalize">{college.type || "N/A"}</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                      <Users className="w-5 h-5 text-gray-400" /> Total Faculty
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-900">{college.totalFaculty || "N/A"}</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                      <Trophy className="w-5 h-5 text-gray-400" /> Year of Establishment
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-900">{college.establishedYear || "N/A"}</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-gray-400" /> Genders Accepted
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-900 capitalize">{college.genderAccepted || "Co-Ed"}</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                      <Users className="w-5 h-5 text-gray-400" /> Student Enrollment
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-900">{college.totalStudents || "N/A"}</td>
                  </tr>
                  <tr className="border-b border-gray-200 hover:bg-gray-50">
                    <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                      <MapPin className="w-5 h-5 text-gray-400" /> Campus Size
                    </td>
                    <td className="py-4 px-6 font-bold text-gray-900">{college.campusSize || "N/A"}</td>
                  </tr>
                  {
                    college.website && (
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                          <Globe className="w-5 h-5 text-[#1c4ecb]" /> Official Website
                        </td>
                        <td className="py-4 px-6 font-bold text-gray-900">
                          <a
                            href={getOutboundCollegeUrl(college.website, college.slug || slug)}
                            target="_blank"
                            rel="noopener"
                            className="text-[#1c4ecb] hover:underline inline-flex items-center gap-1 font-bold break-all"
                          >
                            {college.website} <ExternalLink className="w-3.5 h-3.5 inline shrink-0" />
                          </a>
                        </td>
                      </tr>
                    )
                  }
                  {
                    college.phone && (
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                          <Phone className="w-5 h-5 text-emerald-600" /> Contact / Helpline
                        </td>
                        <td className="py-4 px-6 font-bold text-gray-900">
                          <a href={`tel:${college.phone}`} className="text-[#1c4ecb] hover:underline">
                            {college.phone}
                          </a>
                        </td>
                      </tr>
                    )
                  }
                  {
                    college.email && (
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                          <Mail className="w-5 h-5 text-[#f47d21]" /> Official Email
                        </td>
                        <td className="py-4 px-6 font-bold text-gray-900">
                          <a href={`mailto:${college.email}`} className="text-[#1c4ecb] hover:underline break-all">
                            {college.email}
                          </a>
                        </td>
                      </tr>
                    )
                  }
                  {
                    college.affiliatedUniversity && (
                      <tr className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                          <GraduationCap className="w-5 h-5 text-purple-600" /> Affiliated University
                        </td>
                        <td className="py-4 px-6 font-bold text-gray-900">{college.affiliatedUniversity}</td>
                      </tr>
                    )
                  }
                  {
                    (college.accreditation && (Array.isArray(college.accreditation) ? college.accreditation.length > 0 : Boolean(college.accreditation))) && (
                      <tr className="hover:bg-gray-50">
                        <td className="py-4 px-6 border-r border-gray-200 w-1/2 text-gray-700 flex items-center gap-3">
                          <Award className="w-5 h-5 text-amber-500" /> Accreditations & Approvals
                        </td>
                        <td className="py-4 px-6 font-bold text-gray-900">
                          {Array.isArray(college.accreditation) ? college.accreditation.join(", ") : college.accreditation}
                        </td>
                      </tr>
                    )
                  }
                </tbody >
              </table >
            </div >
          </section >

          {/* COURSES & FEES SECTION */}
          < section id="courses" className="bg-white border border-gray-200 shadow-sm scroll-mt-32" >
            <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
              <h2 className="text-base font-bold text-gray-800">{college.name} Courses & Fees {currentYear}</h2>
            </div>
            {
              college.courses && college.courses.length > 0 ? (
                <div className="p-4">
                  <div className="overflow-x-auto border border-gray-200 mb-6">
                    <table className="w-full text-center text-sm border-collapse">
                      <thead>
                        <tr className="bg-[#0b3658] text-white">
                          <th className="py-3 px-4 border-r border-blue-900 font-medium">Course</th>
                          <th className="py-3 px-4 border-r border-blue-900 font-medium">Average Fees</th>
                          <th className="py-3 px-4 border-r border-blue-900 font-medium">Duration</th>
                          <th className="py-3 px-4 font-medium w-[150px]">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {college.courses.map((course: any, idx: number) => (
                          <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-4 text-left border-r border-gray-200 font-bold text-[#1c4ecb]">
                              {course.name}
                            </td>
                            <td className="py-4 px-4 border-r border-gray-200 font-medium text-gray-800">
                              {course.fees ? `₹${course.fees.toLocaleString()}` : "N/A"}
                            </td>
                            <td className="py-4 px-4 border-r border-gray-200 text-gray-700">
                              {course.duration || "-"}
                            </td>
                            <td className="py-4 px-4">
                              {resolvedCollege && (
                                <button onClick={() => {
                                  const btn = document.querySelector('.apply-trigger-global') as HTMLButtonElement;
                                  if (btn) btn.click();
                                }} className="w-full py-2 border border-[#ff4a4a] text-[#ff4a4a] bg-red-50 hover:bg-red-100 rounded text-xs font-bold transition-colors">
                                  Apply Now
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="bg-[#f2f2f2] px-4 py-3 border border-gray-200 mb-4">
                    <h3 className="text-base font-bold text-gray-800">Courses offered by {college.name} {currentYear}</h3>
                  </div>
                  <div className="space-y-6">
                    {college.courses.map((course: any, idx: number) => (
                      <div key={idx} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="text-[15px] font-bold text-[#0b3658]">{course.name}</h4>
                          <div className="text-right">
                            <span className="text-[15px] font-bold text-[#ff4a4a] block">{course.fees ? `₹${course.fees.toLocaleString()}` : "N/A"} <span className="text-sm font-normal text-gray-500">({course.duration || "N/A"})</span></span>
                            <a href="#" className="text-[11px] font-bold text-[#1c4ecb]">Get Detailed Fees</a>
                          </div>
                        </div>
                        <p className="text-[13px] text-gray-700 mb-3 capitalize">Offline • {course.mode?.replace('_', ' ') || "On Campus"}</p>

                        <p className="text-[13px] text-gray-800 mb-4">
                          <span className="font-bold">Specialization:</span> {course.specializations ? course.specializations.join(" | ") : (course.eligibility || "General")}
                        </p>
                        <div className="flex gap-3">
                          {resolvedCollege && (
                            <button onClick={() => {
                              const btn = document.querySelector('.apply-trigger-global') as HTMLButtonElement;
                              if (btn) btn.click();
                            }} className="bg-[#1c4ecb] hover:bg-blue-800 text-white text-xs font-bold py-2 px-5 rounded">
                              Admission {currentYear}
                            </button>
                          )}
                          <button onClick={() => setIsModalOpen(true)} className="bg-[#ff4a4a] hover:bg-red-600 text-white text-xs font-bold py-2 px-5 rounded flex items-center gap-1">
                            Brochure <Download className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-gray-50 rounded-lg text-gray-500">No courses listed yet.</div>
              )
            }
          </section >

          {/* HIDDEN GLOBAL APPLY BUTTON FOR TRIGGERING */}
          < div className="hidden" >
            {resolvedCollege && <ApplyButton college={resolvedCollege} className="apply-trigger-global" />
            }
          </div >

          {/* ADMISSIONS SECTION (EXAMS ACCEPTED) */}
          {
            (college.applicationProcess?.length > 0 || college.entranceExamsAccepted?.length > 0) && (
              <section id="admissions" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">Exams Accepted by {college.name} {currentYear}</h2>
                </div>
                <div className="p-4 md:p-6">
                  {college.entranceExamsAccepted?.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {college.entranceExamsAccepted.map((exam: string, i: number) => (
                        <div key={i} className="flex items-center gap-4 border border-gray-200 p-4 rounded bg-white">
                          <div className="w-12 h-12 rounded-full border-4 border-green-500 flex items-center justify-center bg-orange-500 shrink-0 overflow-hidden relative">
                            {/* Decorative generic logo since we don't have exact exam logos */}
                            <div className="absolute inset-0 bg-white" style={{ clipPath: 'polygon(0 0, 100% 0, 0 100%)' }}></div>
                          </div>
                          <div>
                            <h4 className="font-bold text-[13px] text-gray-800">{exam}</h4>
                            <p className="text-[11px] text-gray-500 mt-1"><span className="font-bold text-gray-700">Exam Date:</span> Jan 22, {currentYear}</p>
                            <p className="text-[11px] text-gray-500"><span className="font-bold text-gray-700">Result Date:</span> Feb 12, {currentYear}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {college.applicationProcess?.length > 0 && (
                    <div className="mt-8">
                      <h3 className="font-bold text-gray-800 mb-4">Application Process</h3>
                      <div className="space-y-4">
                        {college.applicationProcess.map((step: any, i: number) => (
                          <div key={i} className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-[#f47d21] text-white flex items-center justify-center font-bold shrink-0">{i + 1}</div>
                            <div>
                              <h4 className="font-bold text-gray-900">{step.title}</h4>
                              <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )
          }

          {/* FAQs SECTION */}
          {
            college.faqs?.length > 0 && (
              <section className="bg-white border border-gray-200 shadow-sm">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">FAQs on {college.name}</h2>
                </div>
                <div className="p-4 md:p-6">
                  <div className="border border-gray-200 rounded">
                    {college.faqs.map((faq: any, idx: number) => (
                      <div key={idx} className="border-b border-gray-200 last:border-b-0">
                        <button
                          onClick={() => setExpandedFaq(expandedFaq === idx ? null : idx)}
                          className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
                        >
                          <span className="font-medium text-gray-800 text-[14px]">Q: {faq.question}</span>
                          {expandedFaq === idx ? <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" /> : <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />}
                        </button>
                        {expandedFaq === idx && (
                          <div className="p-4 bg-gray-50 text-[13px] text-gray-600 border-t border-gray-200 leading-relaxed">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )
          }
          {/* GALLERY SECTION */}
          {
            college.gallery && college.gallery.length > 0 && (
              <section id="gallery" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Gallery</h2>
                </div>
                <div className="p-4 md:p-6 grid grid-cols-2 md:grid-cols-3 gap-4">
                  {college.gallery.map((g: any, idx: number) => (
                    <div key={idx} className="aspect-video rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                      <img src={g.url} alt={g.caption || "Campus"} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    </div>
                  ))}
                </div>
              </section>
            )
          }
          {/* PLACEMENTS SECTION */}
          {
            (college.placementPercentage || college.averagePackage || college.topRecruiters?.length > 0 || college.placementStats?.length > 0) && (
              <section id="placements" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Placements</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed space-y-4">
                  <p>
                    {college.name} offers excellent placement opportunities for its students.
                    {college.highestPackage && <span> The highest package offered is <strong>?{college.highestPackage} LPA</strong>.</span>}
                    {college.averagePackage && <span> The average package stands at <strong>?{college.averagePackage} LPA</strong>.</span>}
                  </p>
                  {college.placementPercentage && (
                    <p>Overall placement percentage is <strong>{college.placementPercentage}%</strong>.</p>
                  )}
                  {college.topRecruiters?.length > 0 && (
                    <div>
                      <h3 className="font-bold mb-2">Top Recruiters:</h3>
                      <div className="flex flex-wrap gap-2">
                        {college.topRecruiters.map((r: string, idx: number) => (
                          <span key={idx} className="bg-gray-100 px-3 py-1 rounded border border-gray-200">{r}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            )
          }

          {/* CUTOFFS SECTION */}
          {
            college.cutoffs?.length > 0 && (
              <section id="cutoffs" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Cutoff</h2>
                </div>
                <div className="p-0 overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead className="bg-[#0b3658] text-white">
                      <tr>
                        <th className="py-3 px-4 border-r border-[#1a4b73] font-medium whitespace-nowrap">Program Name</th>
                        <th className="py-3 px-4 border-r border-[#1a4b73] font-medium">Exam</th>
                        <th className="py-3 px-4 border-r border-[#1a4b73] font-medium text-center">Opening Rank</th>
                        <th className="py-3 px-4 font-medium text-center">Closing Rank</th>
                      </tr>
                    </thead>
                    <tbody>
                      {college.cutoffs.map((row: any, idx: number) => (
                        <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4 font-medium text-[#1c4ecb]">{row.programName}</td>
                          <td className="py-3 px-4 text-gray-700">{row.exam}</td>
                          <td className="py-3 px-4 text-center text-gray-700 font-semibold">{row.openingRank || "-"}</td>
                          <td className="py-3 px-4 text-center text-gray-700 font-semibold">{row.closingRank || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )
          }

          {/* SCHOLARSHIPS SECTION */}
          {
            college.scholarships?.length > 0 && (
              <section id="scholarships" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Scholarships</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed">
                  <ul className="list-disc pl-5 space-y-2">
                    {college.scholarships.map((s: string, idx: number) => (
                      <li key={idx}>{s}</li>
                    ))}
                  </ul>
                </div>
              </section>
            )
          }

          {/* FACILITIES SECTION */}
          {
            college.facilities?.length > 0 && (
              <section id="facilities" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Facilities</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed flex flex-wrap gap-3">
                  {college.facilities.map((f: string, idx: number) => (
                    <span key={idx} className="bg-gray-100 px-4 py-2 rounded-full border border-gray-200 font-medium">{f}</span>
                  ))}
                </div>
              </section>
            )
          }
          {/* SPECIALTIES SECTION */}
          {
            college.specialties?.length > 0 && (
              <section id="specialties" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Specialties</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed grid grid-cols-1 md:grid-cols-2 gap-4">
                  {college.specialties.map((s: any, idx: number) => (
                    <div key={idx} className="flex gap-3 items-start bg-gray-50 p-4 rounded-lg border border-gray-100">
                      <div>
                        <h4 className="font-bold text-gray-900">{s.title || s.label}</h4>
                        {s.description && <p className="text-gray-600 mt-1">{s.description}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          }

          {/* APPLICATION PROCESS SECTION */}
          {
            college.applicationProcess?.length > 0 && (
              <section id="application-process" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Application Process</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed space-y-4">
                  {college.applicationProcess.map((step: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-[#0b3658] text-white flex items-center justify-center font-bold shrink-0">{idx + 1}</div>
                      <div className="pt-1">{step}</div>
                    </div>
                  ))}
                </div>
              </section>
            )
          }

          {/* EVENTS & SCHEDULES SECTION */}
          {
            (college.events?.length > 0 || college.schedules?.length > 0) && (
              <section id="events" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Events & Schedules</h2>
                </div>
                <div className="p-4 md:p-6 text-sm text-gray-700 leading-relaxed space-y-6">

                  {college.schedules?.length > 0 && (
                    <div>
                      <h3 className="font-bold text-lg mb-3 text-gray-900 border-b border-gray-100 pb-2">Important Schedules</h3>
                      <div className="space-y-4">
                        {college.schedules.map((sched: any, idx: number) => (
                          <div key={idx} className="border border-gray-200 rounded-lg overflow-hidden">
                            <div className="bg-gray-50 px-4 py-2 font-bold text-[#0b3658] border-b border-gray-200">
                              {sched.examName || "General"} Schedule
                            </div>
                            <table className="w-full text-left">
                              <tbody>
                                {sched.events?.map((e: any, i: number) => (
                                  <tr key={i} className="border-b border-gray-100 last:border-0 hover:bg-gray-50">
                                    <td className="py-2 px-4 font-medium text-gray-800">{e.event || e.name}</td>
                                    <td className="py-2 px-4 text-gray-600">{e.date}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {college.events?.length > 0 && (
                    <div>
                      <h3 className="font-bold text-lg mb-3 text-gray-900 border-b border-gray-100 pb-2">Upcoming & Past Events</h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead className="bg-[#0b3658] text-white">
                            <tr>
                              <th className="py-3 px-4 font-medium border-r border-[#1a4b73]">Course / General</th>
                              <th className="py-3 px-4 font-medium border-r border-[#1a4b73]">Event Title</th>
                              <th className="py-3 px-4 font-medium">Date & Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {college.events.map((e: any, idx: number) => (
                              <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                                <td className="py-3 px-4">
                                  <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded text-xs font-semibold">{e.course || "General"}</span>
                                </td>
                                <td className="py-3 px-4 font-medium text-gray-800">{e.title}</td>
                                <td className="py-3 px-4 text-gray-600 flex items-center gap-2">
                                  <span>{e.date}</span>
                                  {e.status && (
                                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${e.status === "upcoming" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                      {e.status}
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                </div>
              </section>
            )
          }

          {/* ALUMNI & NEWS SECTION */}
          {
            (college.notableAlumni?.length > 0 || college.newsUpdates?.length > 0) && (
              <section id="alumni-news" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200 flex justify-between">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Alumni & News</h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-200">

                  {/* ALUMNI */}
                  <div className="p-4 md:p-6">
                    <h3 className="font-bold text-lg mb-4 text-[#0b3658]">Notable Alumni</h3>
                    {college.notableAlumni?.length > 0 ? (
                      <ul className="space-y-3">
                        {college.notableAlumni.map((alumnus: string, idx: number) => (
                          <li key={idx} className="flex gap-3 items-center">
                            <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center shrink-0">
                              <span className="text-gray-500 font-bold">{alumnus.charAt(0)}</span>
                            </div>
                            <div>
                              <p className="font-bold text-gray-800">{alumnus}</p>
                              <p className="text-xs text-gray-500">Distinguished Alumnus</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">No alumni data available.</p>
                    )}
                  </div>

                  {/* NEWS */}
                  <div className="p-4 md:p-6">
                    <h3 className="font-bold text-lg mb-4 text-[#0b3658]">Latest News</h3>
                    {college.newsUpdates?.length > 0 ? (
                      <ul className="space-y-4">
                        {college.newsUpdates.map((news: any, idx: number) => (
                          <li key={idx} className="border-l-2 border-orange-500 pl-4 py-1">
                            <p className="font-semibold text-gray-800 leading-tight mb-1">{news.title}</p>
                            <p className="text-xs text-gray-500">{news.date ? new Date(news.date).toLocaleDateString() : "Recent"}</p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-gray-500">No news updates available.</p>
                    )}
                  </div>
                </div>
              </section>
            )
          }

          {/* REVIEWS SECTION */}
          {
            (true) && (
              <section id="reviews" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Reviews</h2>
                </div>

                <div className="p-4 md:p-6">
                  {
                    (true) && (
                      <div className="flex flex-col md:flex-row gap-6 mb-8 border border-gray-200 rounded p-4">

                        {/* Overall Score */}
                        <div className="flex flex-col items-center justify-center shrink-0 w-32 border-r border-gray-200 pr-4">
                          <p className="text-[13px] font-bold text-gray-900 mb-1">Overall Rating</p>
                          <span className="text-5xl font-black text-gray-900">{college.overallRating || 4.2}</span>
                          <div className="flex text-[#c0e02c] my-1 gap-1">
                            {"★".repeat(Math.round(college.overallRating))}{"☆".repeat(5 - Math.round(college.overallRating))}
                          </div>
                          <span className="text-[11px] text-gray-600 flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> {college.reviews?.length || 0} Verified Reviews.
                          </span>
                        </div >

                        {/* Distribution */}
                        < div className="flex-1 border-r border-gray-200 pr-4" >
                          <p className="text-[13px] font-bold text-gray-900 mb-2">Distribution of Rating</p>
                          <div className="space-y-1">
                            {['>4-5 star', '>3-4 star', '>2-3 star', '1-2 star'].map((label, idx) => {
                              const val = idx === 0 ? 1 : idx === 1 ? 1 : 0;
                              return (
                                <div key={label} className="flex items-center gap-3 text-[11px]">
                                  <span className="w-16 text-gray-600">{label}</span>
                                  <div className="flex-1 h-1.5 bg-gray-200">
                                    <div className="h-full bg-yellow-400" style={{ width: `${val * 50}%` }}></div>
                                  </div>
                                  <span className="w-4 text-right text-gray-500">{val}</span>
                                </div>
                              )
                            })}
                          </div>
                        </div >

                        {/* Category Ratings */}
                        < div className="flex-1 space-y-2" >
                          {
                            [
                              { label: "Placements & Internships", val: college.placementRating || college.overallRating },
                              { label: "Fees & Scholarships", val: college.facultyRating || college.overallRating },
                              { label: "Academics & Faculty", val: Math.min(5, college.overallRating + 0.3).toFixed(1) },
                              { label: "Clubs & Associations", val: Math.min(5, college.overallRating + 0.5).toFixed(1) }
                            ].map(r => (
                              <div key={r.label} className="flex items-center justify-between text-[11px]">
                                <span className="text-gray-700">{r.label}</span>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-gray-900">{r.val}</span>
                                  <div className="flex text-[#c0e02c] tracking-tighter">
                                    {"★".repeat(Math.round(Number(r.val)))}{"☆".repeat(5 - Math.round(Number(r.val)))}
                                  </div>
                                </div>
                              </div>
                            ))
                          }
                        </div >
                      </div >
                    )
                  }

                  {
                    college.reviews?.length > 0 && (
                      <div className="space-y-4">
                        {college.reviews.map((rev: any, idx: number) => (
                          <div key={idx} className="border border-gray-200 rounded p-4">
                            <div className="flex items-start justify-between mb-3 border-b border-gray-100 pb-3">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                  <img src="https://api.dicebear.com/7.x/bottts/svg?seed=user" alt="avatar" className="w-8 h-8 opacity-50" />
                                </div>
                                <div>
                                  <p className="font-bold text-gray-800 text-[13px]">
                                    {rev.reviewerName || "Student"}
                                    <span className="text-gray-400 font-normal"> • Batch 2021 • B.Tech</span>
                                  </p>
                                  <div className="flex items-center gap-2 mt-1">
                                    <span className="text-xs font-bold text-gray-900">{rev.rating || "4.5"}</span>
                                    <div className="flex text-[#c0e02c] text-xs">
                                      {"★".repeat(Math.round(rev.rating || 5))}{"☆".repeat(5 - Math.round(rev.rating || 5))}
                                    </div>
                                    <span className="text-[11px] text-gray-400">• Reviewed on May 11, 2018</span>
                                  </div>
                                </div>
                              </div>
                              {rev.isVerified && (
                                <span className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                                  <CheckCircle2 className="w-3 h-3 fill-emerald-600 text-white" /> Verified
                                </span>
                              )}
                            </div>
                            <div className="text-[13px] text-gray-700 leading-relaxed space-y-2">
                              <p><span className="font-bold text-gray-900">Placements & Internships :</span> {rev.comment}</p>
                              <p><span className="font-bold text-gray-900">Entrance Exams & Admissions :</span> The admission process was smooth.</p>
                            </div>
                            <button className="text-[11px] font-bold text-[#ff4a4a] mt-3 flex items-center gap-1">
                              Read More <ChevronDown className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )
                  }
                </div >
              </section >
            )
          }

          {/* CAMPUS GALLERY SECTION */}
          {
            college.gallery && college.gallery.length > 0 && (
              <section id="gallery" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
                <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200 flex justify-between items-center">
                  <h2 className="text-base font-bold text-gray-800">{college.name} Campus & Facilities Gallery</h2>
                  <span className="text-xs text-gray-500 font-medium">{college.gallery.length} Photos</span>
                </div>
                <div className="p-4 md:p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
                  {college.gallery.map((img: any, idx: number) => (
                    <div key={idx} className="group relative rounded-lg overflow-hidden border border-gray-200 bg-gray-100 aspect-video shadow-xs hover:shadow-md transition-all">
                      <img src={img.url} alt={img.caption || `Campus photo ${idx + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      {img.caption && (
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2 text-white text-[11px] font-medium truncate">
                          {img.caption}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )
          }

          {/* POPULAR COLLEGES NEAR YOU SECTION (POINT 5) */}
          <section id="near-you" className="bg-white border border-gray-200 shadow-sm scroll-mt-32">
            <div className="bg-[#f2f2f2] px-4 py-3 border-b border-gray-200 flex justify-between items-center">
              <h2 className="text-base font-bold text-gray-800">Popular Colleges Near You</h2>
              <a href="/colleges" className="text-xs font-bold text-[#1c4ecb]">View All</a>
            </div>
            <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {similarColleges.map((col: any, idx: number) => (
                <div key={idx} className="border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow bg-white flex flex-col justify-between">
                  <div className="flex gap-3">
                    <img src={col.image || col.logo || "/placeholder.jpg"} alt={col.name} className="w-14 h-14 object-cover rounded-md shrink-0 border border-gray-200" />
                    <div>
                      <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{col.name}</h4>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5"><MapPin className="w-3 h-3 text-[#f47d21]" />{col.city || col.location?.city}, {col.state || col.location?.state}</p>
                      <div className="flex items-center gap-1 mt-1 text-xs text-amber-500 font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" /> {col.rating || 4.2}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-gray-600">Avg Fees: {col.tuitionFee?.domestic || "₹1.5 Lakh"}</span>
                    <a href={`/colleges/${col.slug}`} className="text-xs font-bold text-white bg-[#1c4ecb] px-3 py-1 rounded hover:bg-blue-800 transition-colors">Apply Now</a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div >

        {/* 30% RIGHT COLUMN (SIDEBAR) */}
        < div className="w-full lg:w-[30%]" >
          <div className="sticky top-[120px] space-y-6">


            {/* OFFICIAL CONTACT CARD */}
            {
              (college.website || college.phone || college.email || college.affiliatedUniversity) && (
                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
                  <div className="bg-[#0b3658] px-4 py-3 text-white flex items-center justify-between">
                    <h3 className="text-sm font-bold flex items-center gap-2">
                      <Building className="w-4 h-4 text-[#f47d21]" />
                      Official College Contact
                    </h3>
                  </div>
                  <div className="p-4 space-y-3.5 text-xs">
                    {college.website && (
                      <div className="flex items-start gap-2.5">
                        <Globe className="w-4 h-4 text-[#1c4ecb] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <span className="text-gray-500 block text-[11px] font-medium">Official Website</span>
                          <a
                            href={getOutboundCollegeUrl(college.website, college.slug || slug)}
                            target="_blank"
                            rel="noopener"
                            className="text-[#1c4ecb] font-bold hover:underline break-all inline-flex items-center gap-1 mt-0.5"
                          >
                            {college.website.replace(/^https?:\/\//, '').replace(/\/$/, '')} <ExternalLink className="w-3 h-3 inline shrink-0" />
                          </a>
                        </div>
                      </div>
                    )}
                    {college.phone && (
                      <div className="flex items-start gap-2.5">
                        <Phone className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <span className="text-gray-500 block text-[11px] font-medium">Admission Helpline</span>
                          <a href={`tel:${college.phone}`} className="text-gray-900 font-bold hover:text-[#1c4ecb] mt-0.5 block">
                            {college.phone}
                          </a>
                        </div>
                      </div>
                    )}
                    {college.email && (
                      <div className="flex items-start gap-2.5">
                        <Mail className="w-4 h-4 text-[#f47d21] shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <span className="text-gray-500 block text-[11px] font-medium">Official Email</span>
                          <a href={`mailto:${college.email}`} className="text-gray-900 font-bold hover:text-[#1c4ecb] break-all mt-0.5 block">
                            {college.email}
                          </a>
                        </div>
                      </div>
                    )}
                    {college.affiliatedUniversity && (
                      <div className="flex items-start gap-2.5 pt-2 border-t border-gray-100">
                        <GraduationCap className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
                        <div className="min-w-0 flex-1">
                          <span className="text-gray-500 block text-[11px] font-medium">Affiliation</span>
                          <span className="text-gray-900 font-semibold mt-0.5 block">{college.affiliatedUniversity}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )
            }

            {/* LIVE APPLICATION FORM SIDEBAR WIDGET */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="bg-[#0b3658] px-4 py-3 text-white flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
                  Live Application Form
                </h3>
                <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded font-bold uppercase tracking-wider">Active</span>
              </div>
              <div className="p-3.5 space-y-2.5">
                {liveApplicationColleges.length > 0 ? (
                  liveApplicationColleges.map((app: any, i: number) => {
                    const feeText = formatCollegeFee(app);
                    return (
                      <div key={app._id || i} className="flex items-center justify-between p-2.5 bg-gray-50 rounded-lg border border-gray-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all">
                        <div className="min-w-0 flex-1 pr-2">
                          <a
                            href={`/colleges/${app.slug}`}
                            className="text-xs font-bold text-gray-900 hover:text-[#1c4ecb] transition-colors line-clamp-1 block"
                          >
                            {app.name}
                          </a>
                          <div className="flex items-center gap-2 mt-0.5 text-[11px] text-gray-500">
                            <span>Fees: <strong className="text-gray-700 font-semibold">{feeText}</strong></span>
                            {(app.location?.city || app.city) && (
                              <span className="text-[10px] text-gray-400 truncate">• {app.location?.city || app.city}</span>
                            )}
                          </div>
                        </div>
                        <a
                          href={`/colleges/${app.slug}`}
                          className="text-[11px] font-bold bg-[#1c4ecb] hover:bg-blue-800 text-white px-3 py-1.5 rounded-md transition-colors shrink-0 shadow-xs"
                        >
                          Apply Now
                        </a>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-xs text-gray-400 py-3 text-center">Loading applications...</div>
                )}
              </div>
            </div>


            {/* COLLEGES NEAR YOU SIDEBAR WIDGET (POINT 6) */}
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
              <div className="bg-[#0b3658] px-4 py-3 text-white flex items-center justify-between">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#f47d21]" />
                  Colleges Near You
                </h3>
                <a href="/colleges" className="text-[11px] font-semibold text-blue-200 hover:text-white transition-colors">
                  View All
                </a>
              </div>
              <div className="p-3 space-y-3">
                {similarColleges.slice(0, 3).map((col: any, idx: number) => (
                  <a
                    key={idx}
                    href={`/colleges/${col.slug}`}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-50 border border-gray-100 transition-colors group"
                  >
                    <img
                      src={col.image || col.logo || "/placeholder.jpg"}
                      alt={col.name}
                      className="w-11 h-11 object-cover rounded-md border border-gray-200 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-xs text-gray-900 group-hover:text-[#1c4ecb] transition-colors truncate">
                        {col.name}
                      </h4>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-[#f47d21] shrink-0" />
                        {col.city || col.location?.city || "Dehradun"}, {col.state || col.location?.state || "Uttarakhand"}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-amber-500 font-bold mt-0.5">
                        <Star className="w-3 h-3 fill-current" /> {col.rating || 4.2}
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            {/* ENQUIRY FORM */}
            <div className="bg-white rounded border border-gray-200 overflow-hidden shadow-sm">
              <div className="bg-[#1c4ecb] p-5 text-white text-center">
                <h3 className="text-lg font-bold mb-1">Request Free Counselling</h3>
                <p className="text-blue-100 text-[13px]">Get expert guidance for admission</p>
              </div>
              <form onSubmit={handleLeadSubmit} className="p-5 space-y-4">
                <input required type="text" placeholder="Your Full Name *" className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#1c4ecb] outline-none transition-colors" value={leadForm.name} onChange={e => setLeadForm({ ...leadForm, name: e.target.value })} />
                <input required type="email" placeholder="Email Address *" className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#1c4ecb] outline-none transition-colors" value={leadForm.email} onChange={e => setLeadForm({ ...leadForm, email: e.target.value })} />
                <input required type="tel" placeholder="Mobile Number *" className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#1c4ecb] outline-none transition-colors" value={leadForm.phone} onChange={e => setLeadForm({ ...leadForm, phone: e.target.value })} />
                <select required className="w-full bg-white border border-gray-200 rounded px-3 py-2 text-sm focus:border-[#1c4ecb] outline-none transition-colors" value={leadForm.courseInterest} onChange={e => setLeadForm({ ...leadForm, courseInterest: e.target.value })}>
                  <option value="" disabled>Select Interested Course *</option>
                  {college.courses?.map((c: any, i: number) => <option key={i} value={c.name}>{c.name}</option>)}
                  <option value="Other">Other</option>
                </select>
                <button type="submit" disabled={leadLoading} className="w-full bg-[#f47d21] hover:bg-[#d96a1a] text-white rounded px-4 py-2.5 font-bold transition-colors disabled:opacity-70 mt-2">
                  {leadLoading ? "Submitting..." : "Submit Request"}
                </button>
                <p className="text-[11px] text-gray-400 text-center mt-2">By submitting this form, you agree to our Terms of Use and Privacy Policy.</p>
              </form>
            </div>

            {/* ADS BANNER */}
            <div>
              <SidebarAdsBanner slot="college" />
            </div>
          </div >
        </div >
      </main >

      {/* SIMILAR ENGINEERING COLLEGES SECTION (POINT 7) */}
      < div className="max-w-[1280px] mx-auto px-4 md:px-8 mb-8" >
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="bg-[#0b3658] px-6 py-4 text-white flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Building className="w-5 h-5 text-[#f47d21]" />
              Similar Engineering Colleges
            </h2>
            <a href="/colleges" className="text-xs font-bold text-blue-200 hover:text-white transition-colors">
              Explore All Colleges →
            </a>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {similarColleges.slice(0, 3).map((col: any, idx: number) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow bg-white flex flex-col justify-between">
                <div className="flex gap-3">
                  <img src={col.image || col.logo || "/placeholder.jpg"} alt={col.name} className="w-14 h-14 object-cover rounded-md shrink-0 border border-gray-200" />
                  <div>
                    <h4 className="font-bold text-sm text-gray-900 line-clamp-1">{col.name}</h4>
                    <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3.5 h-3.5 text-[#f47d21]" />
                      {col.city || col.location?.city || "Dehradun"}, {col.state || col.location?.state || "Uttarakhand"}
                    </p>
                    <div className="flex items-center gap-1 mt-1 text-xs text-amber-500 font-bold">
                      <Star className="w-3.5 h-3.5 fill-current" /> {col.rating || 4.2}
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-600">Avg Fees: {col.tuitionFee?.domestic || "₹1.5 Lakh"}</span>
                  <a href={`/colleges/${col.slug}`} className="text-xs font-bold text-white bg-[#1c4ecb] px-3.5 py-1.5 rounded hover:bg-blue-800 transition-colors">
                    Apply Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div >

      {/* TOP SLIDER AD BANNER BELOW SIMILAR COLLEGES */}
      < div className="max-w-[1280px] mx-auto px-4 md:px-8 mb-12" >
        <HeroTopAdBanner />
      </div >

      {/* FIXED BOTTOM BAR */}
      < div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] py-3 px-4" >
        <div className="max-w-[1280px] mx-auto flex items-center justify-center gap-3 sm:gap-4">
          <button onClick={() => setIsModalOpen(true)} className="flex-1 sm:flex-none sm:min-w-[200px] rounded border-2 border-[#1c4ecb] bg-white px-4 py-2 text-sm font-bold text-[#1c4ecb] hover:bg-blue-50 transition-colors">
            Request A Callback
          </button>
          {resolvedCollege && <ApplyButton college={resolvedCollege} className="flex-1 sm:flex-none sm:min-w-[200px] rounded !py-2" />}
        </div>
      </div >

      {/* MODAL FORM */}
      {
        isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in duration-200">
              <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 text-white hover:text-gray-200 bg-black/20 rounded-full w-8 h-8 flex items-center justify-center z-10 font-bold">✕</button>
              <div className="bg-[#1c4ecb] p-6 text-white text-center">
                <h3 className="text-xl font-bold mb-1">Request Free Counselling</h3>
                <p className="text-blue-100 text-sm">Get expert guidance for admission</p>
              </div>
              <form onSubmit={(e) => { handleLeadSubmit(e); setIsModalOpen(false); }} className="p-6 space-y-4">
                {/* Inputs omitted for brevity, keeping standard ones */}
                <input required type="text" placeholder="Your Full Name *" className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-3 text-sm focus:border-[#1c4ecb] outline-none" value={leadForm.name} onChange={e => setLeadForm({ ...leadForm, name: e.target.value })} />
                <input required type="email" placeholder="Email Address *" className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-3 text-sm focus:border-[#1c4ecb] outline-none" value={leadForm.email} onChange={e => setLeadForm({ ...leadForm, email: e.target.value })} />
                <input required type="tel" placeholder="Mobile Number *" className="w-full bg-gray-50 border border-gray-200 rounded px-4 py-3 text-sm focus:border-[#1c4ecb] outline-none" value={leadForm.phone} onChange={e => setLeadForm({ ...leadForm, phone: e.target.value })} />
                <button type="submit" disabled={leadLoading} className="w-full bg-[#f47d21] hover:bg-[#d96a1a] text-white rounded px-4 py-3 font-bold transition-colors disabled:opacity-70">
                  {leadLoading ? "Submitting..." : "Submit Request"}
                </button>
              </form>
            </div>
          </div>
        )
      }

      <style jsx global>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div >
  );
}
