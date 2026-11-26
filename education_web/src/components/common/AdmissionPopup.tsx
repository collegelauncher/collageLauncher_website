"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { ArrowRight, CheckCircle, ChevronDown, FlaskConical, Mail, Building } from "lucide-react";
import { Award, BookOpen, GraduationCap, Laptop, MapPin, Phone, Shield, Sparkles, Star, TrendingUp, User, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import Link from "next/link";
import { Toaster, toast } from "sonner";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

import { Country, State, City } from "country-state-city";
import { CustomDropdown } from "@/components/common/CustomDropdown";
import { STATE_DISTRICTS } from "@/features/colleges/components/CollegeFilterSidebar";
import { useClickOutside } from "@/hooks";
import { useAuth } from "@/context/AuthContext";
import { useApplication } from "@/context/ApplicationContext";
import apiClient from "@/services/apiClient";
import { DocumentUpload } from "@/features/apply/components/DocumentUpload";
import { Document, DocumentType } from "@/types";

/* ─────────────────────────── TYPES ─────────────────────────── */

type Step = 1 | 2;

interface FormData {
  fullName: string;
  email: string;
  mobile: string;
  country: string;
  state: string;
  district: string;
  city: string;
  collegeName: string;
  courseName: string;
  stream: string;
  budget: string;
  consent: boolean;
}

const BUDGET_OPTIONS = [
  { label: "Below ₹1 Lakh", value: "1L", short: "< ₹1L" },
  { label: "₹1 – 3 Lakhs", value: "3L", short: "₹1–3L" },
  { label: "₹3 – 5 Lakhs", value: "5L", short: "₹3–5L" },
  { label: "Above ₹5 Lakhs", value: "10L", short: "> ₹5L" },
];

const STREAMS = [
  { label: "UG", value: "ug", Icon: GraduationCap },
  { label: "PG", value: "pg", Icon: Award },
  { label: "Diploma", value: "diploma", Icon: BookOpen },
  { label: "PhD", value: "phd", Icon: FlaskConical },
  { label: "Certificate", value: "certificate", Icon: Star },
  { label: "Online", value: "online", Icon: Laptop },
];

const STATS = [
  { icon: <Star className="h-4 w-4" />, value: "500+", label: "Top Colleges" },
  { icon: <TrendingUp className="h-4 w-4" />, value: "50K+", label: "Students Guided" },
  { icon: <Shield className="h-4 w-4" />, value: "24/7", label: "Expert Support" },
];

const BENEFITS = [
  "Expert counselling for top colleges & courses",
  "Compare fees, rankings & placements instantly",
  "Scholarship alerts & admission updates",
];

/* ═══════════════════════════ MAIN COMPONENT ═══════════════════════════ */

const DOCUMENT_TYPES: { type: DocumentType; label: string; required: boolean }[] = [
  { type: "photo", label: "Passport Size Photo", required: true },
  { type: "aadhar", label: "Aadhar Card", required: true },
  { type: "10th_marksheet", label: "10th Marksheet", required: true },
  { type: "12th_marksheet", label: "12th Marksheet", required: true },
  { type: "domicile", label: "Domicile Certificate", required: false },
  { type: "category_cert", label: "Category Certificate", required: false },
];

export default function AdmissionPopup() {
  const { user } = useAuth();
  const { isAdmissionOpen, setAdmissionOpen, draft, setDocuments, updateUserDetails } = useApplication();
  const [step, setStep] = useState<1 | 2>(1);

  const [apiStreams, setApiStreams] = useState<string[]>([]);
  const [guestData, setGuestData] = useState({
    name: "",
    email: "",
    collegeName: "",
    stream: "",
    level: "",
    mobile: "",
    ageConfirm: false,
    termsConfirm: false
  });

  useEffect(() => {
    apiClient.get("/public/colleges/filters")
      .then(res => {
        if (res.data?.data?.streams) setApiStreams(res.data.data.streams);
      })
      .catch(console.error);
  }, []);

  const handleGuestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestData.ageConfirm || !guestData.termsConfirm) {
      toast.error("Please confirm your age and agree to the terms.");
      return;
    }
    setIsSubmitting(true);
    try {
      await apiClient.post("/public/leads", {
        name: guestData.name,
        email: guestData.email,
        phone: guestData.mobile,
        source: "website",
        collegeName: guestData.collegeName,
        courseInterest: guestData.stream,
        qualification: guestData.level,
        message: "Consent given to contact."
      });
      toast.success("Details Submitted Successfully!");
      setTimeout(() => {
        setIsSubmitting(false);
        setAdmissionOpen(false);
      }, 2000);
    } catch (err: any) {
      setIsSubmitting(false);
      toast.error(err?.response?.data?.message || "Failed to submit.");
    }
  };


  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    mobile: "",
    country: "IN",
    state: "",
    district: "",
    city: "",
    collegeName: "",
    courseName: "",
    stream: "ug",
    budget: "3L",
    consent: true,
  });

  // ✅ FIX: useMemo se wrap kiya — saare countries, states, cities ab correctly load honge
  const countries = useMemo(() => Country.getAllCountries(), []);

  const states = useMemo(
    () => (formData.country ? State.getStatesOfCountry(formData.country) : []),
    [formData.country]
  );

  const cities = useMemo(
    () =>
      formData.country && formData.state
        ? City.getCitiesOfState(formData.country, formData.state)
        : [],
    [formData.country, formData.state]
  );

  const districts = useMemo(() => {
    if (!formData.state) return [];
    const stateObj = states.find((s) => s.isoCode === formData.state);
    if (!stateObj) return [];
    const stateName = stateObj.name;
    if (STATE_DISTRICTS[stateName]) {
      return STATE_DISTRICTS[stateName];
    }
    return cities.map((c) => c.name);
  }, [formData.state, states, cities]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  // Sync user details and saved info into form state when open
  useEffect(() => {
    if (isAdmissionOpen) {
      setStep(1);
      const userDetails = draft.userDetails || {};
      setFormData({
        fullName: userDetails.name || user?.name || "",
        email: userDetails.email || user?.email || "",
        mobile: userDetails.phone || user?.phone || "",
        country: (userDetails as any).country || "IN",
        state: (userDetails as any).state || "",
        district: (userDetails as any).district || "",
        city: (userDetails as any).city || "",
        collegeName: "",
        courseName: "",
        stream: (userDetails as any).stream || "ug",
        budget: (userDetails as any).budget || "3L",
        consent: true,
      });
    }
  }, [isAdmissionOpen, user, draft.userDetails]);

  /* lock body scroll */
  useEffect(() => {
    document.body.style.overflow = isAdmissionOpen ? "hidden" : "auto";
    return () => { document.body.style.overflow = "auto"; };
  }, [isAdmissionOpen]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Check if required documents are uploaded
    const requiredDocs = DOCUMENT_TYPES.filter(d => d.required);
    const uploadedDocs = (draft.documents || []).filter(d => requiredDocs.some(r => r.type === d.type));
    if (uploadedDocs.length < requiredDocs.length) {
      toast.error("Please upload all required documents first.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Always create a lead from the website admission form
      await apiClient.post("/public/leads", {
        name: formData.fullName,
        email: formData.email,
        phone: formData.mobile,
        source: "website",
        courseInterest: formData.stream,
        location: {
          country: formData.country,
          state: formData.state,
          district: formData.district,
          city: formData.city
        },
        collegeName: formData.collegeName,
        courseName: formData.courseName,
        budget: formData.budget,
        message: `Consent given to contact.`
      });

      // 1. Save to backend profile if authenticated
      if (user) {
        await apiClient.put("/student/profile", {
          name: formData.fullName,
          phone: formData.mobile,
          address: {
            country: formData.country,
            state: formData.state,
            district: formData.district,
            city: formData.city
          },
          preferences: {
            streamInterest: formData.stream,
            budget: {
              min: formData.budget === "1L" ? 0 : formData.budget === "3L" ? 100000 : formData.budget === "5L" ? 300000 : 500000,
              max: formData.budget === "1L" ? 100000 : formData.budget === "3L" ? 300000 : formData.budget === "5L" ? 500000 : 10000000
            }
          }
        });
      }

      // 2. Sync to ApplicationContext userDetails
      updateUserDetails({
        name: formData.fullName,
        email: formData.email,
        phone: formData.mobile,
        qualification: formData.stream === "ug" ? "12th" : formData.stream === "pg" ? "graduate" : "12th",
        district: formData.district,
      });

      // 3. Mark registered in localStorage (optional/fallback)
      if (typeof window !== "undefined") {
        localStorage.setItem("cl-registered", "true");
        sessionStorage.setItem("admission_popup_submitted", "true");
        localStorage.removeItem("admission_popup_closed_time");
      }
      localStorage.setItem("cl-user", JSON.stringify({
        fullName: formData.fullName,
        mobile: formData.mobile,
        country: formData.country,
        state: formData.state,
        district: formData.district,
        city: formData.city,
        stream: formData.stream,
        budget: formData.budget,
        registeredAt: new Date().toISOString(),
      }));

      toast.success("Admission Form Saved! 🎉", {
        description: "Your details and documents have been saved successfully.",
        duration: 2000,
      });

      setTimeout(() => {
        setIsSubmitting(false);
        setAdmissionOpen(false);
      }, 2000);
    } catch (error: any) {
      setIsSubmitting(false);
      toast.error(error.response?.data?.message || "Failed to save details. Please try again.");
    }
  };

  const handleDocumentUpload = (doc: Document) => {
    const updated = (draft.documents || []).filter((d) => d.type !== doc.type);
    updated.push(doc);
    setDocuments(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("application_documents", JSON.stringify(updated));
    }
  };

  const handleDocumentDelete = (type: DocumentType) => {
    const updated = (draft.documents || []).filter((d) => d.type !== type);
    setDocuments(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("application_documents", JSON.stringify(updated));
    }
  };

  // If the user has an active application, do not render this popup
  const [hasActiveApp, setHasActiveApp] = useState(false);
  useEffect(() => {
    if (typeof window !== "undefined") {
      setHasActiveApp(sessionStorage.getItem("has_active_application") === "true");
    }
  }, [user, isAdmissionOpen]);

  if (!isAdmissionOpen || hasActiveApp) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=DM+Sans:wght@300;400;500;700&display=swap');

        .cl-overlay { animation: clOverlayIn .3s ease forwards; }
        @keyframes clOverlayIn { from { opacity:0 } to { opacity:1 } }

        .cl-modal { animation: clModalIn .4s cubic-bezier(.34,1.56,.64,1) forwards; }
        @keyframes clModalIn {
          from { opacity:0; transform:scale(.92) translateY(16px) }
          to   { opacity:1; transform:scale(1)  translateY(0) }
        }

        .cl-left-bg {
          background: linear-gradient(160deg,#020c1b 0%,#051628 40%,#071e36 70%,#0a2444 100%);
        }
        .cl-orb-1 {
          background: radial-gradient(circle,rgba(37,99,235,.35) 0%,transparent 70%);
          animation: clOrbFloat 6s ease-in-out infinite;
        }
        .cl-orb-2 {
          background: radial-gradient(circle,rgba(16,185,129,.2) 0%,transparent 70%);
          animation: clOrbFloat 8s ease-in-out infinite reverse;
        }
        .cl-orb-3 {
          background: radial-gradient(circle,rgba(99,102,241,.25) 0%,transparent 70%);
          animation: clOrbFloat 7s ease-in-out infinite 2s;
        }
        @keyframes clOrbFloat {
          0%,100% { transform:translate(0,0) scale(1) }
          33%     { transform:translate(15px,-20px) scale(1.05) }
          66%     { transform:translate(-10px,10px) scale(.97) }
        }

        .cl-grid-lines {
          background-image:
            linear-gradient(rgba(255,255,255,.03) 1px,transparent 1px),
            linear-gradient(90deg,rgba(255,255,255,.03) 1px,transparent 1px);
          background-size:40px 40px;
        }

        .cl-stat-card {
          background:rgba(255,255,255,.06);
          border:1px solid rgba(255,255,255,.1);
          backdrop-filter:blur(12px);
          transition:all .25s ease;
        }
        .cl-stat-card:hover {
          background:rgba(255,255,255,.1);
          border-color:rgba(255,255,255,.18);
          transform:translateY(-2px);
        }

        .cl-badge {
          background:rgba(37,99,235,.15);
          border:1px solid rgba(37,99,235,.3);
          box-shadow:0 0 20px rgba(37,99,235,.15);
        }

        .cl-input {
          font-family:"DM Sans",sans-serif;
          transition:all .2s ease;
          background:#f9fafb;
          border:1.5px solid #e5e7eb;
          color:#111827;
        }
        .cl-input:focus {
          background:#fff;
          border-color:#2563eb;
          box-shadow:0 0 0 4px rgba(37,99,235,.08);
          outline:none;
        }

        .cl-stream-card {
          border:1.5px solid #e5e7eb;
          border-radius:14px;
          background:#f9fafb;
          cursor:pointer;
          transition:all .2s ease;
          display:flex;
          flex-direction:column;
          align-items:center;
          justify-content:center;
          padding:14px 8px;
          gap:6px;
        }
        .cl-stream-card:hover { border-color:#bfdbfe; background:#eff6ff; }
        .cl-stream-card.selected { border-color:#2563eb; background:#eff6ff; }

        .cl-budget-tag {
          padding:6px 14px;
          border-radius:100px;
          border:1.5px solid #e5e7eb;
          font-size:12px;
          font-weight:600;
          color:#6b7280;
          cursor:pointer;
          transition:all .2s ease;
          background:#f9fafb;
          white-space:nowrap;
        }
        .cl-budget-tag:hover { border-color:#bfdbfe; }
        .cl-budget-tag.selected { border-color:#2563eb; background:#eff6ff; color:#1d4ed8; }

        .cl-step-dot {
          width:28px; height:28px; border-radius:50%;
          border:2px solid #e5e7eb;
          display:flex; align-items:center; justify-content:center;
          font-size:12px; font-weight:600; color:#9ca3af;
          transition:all .3s ease; background:#fff; flex-shrink:0;
        }
        .cl-step-dot.active { border-color:#2563eb; background:#2563eb; color:#fff; }
        .cl-step-dot.done   { border-color:#10b981; background:#10b981; color:#fff; }

        .cl-close-btn {
          transition:all .2s ease;
          background:rgba(255,255,255,.95);
          backdrop-filter:blur(8px);
        }
        .cl-close-btn:hover { background:#fff; transform:rotate(90deg) scale(1.1); }

        .phone-input-container {
          font-family: inherit;
          width: 100%;
          position: relative;
        }
        .phone-input-container .react-tel-input {
          width: 100%;
        }
        .phone-input-container .form-control {
          height: 48px !important;
          border-radius: 12px !important;
          border: 1.5px solid #e5e7eb !important;
          background: #f9fafb !important;
          color: #111827 !important;
          font-size: 14px !important;
          width: 100% !important;
          padding-left: 56px !important;
          box-shadow: none !important;
        }
        .phone-input-container .form-control:focus {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 3px rgba(37,99,235,.12) !important;
          background: #fff !important;
        }
        .phone-input-container .flag-dropdown {
          border: none !important;
          background: transparent !important;
          top: 2px !important;
          bottom: 2px !important;
          left: 2px !important;
          border-radius: 10px 0 0 10px !important;
        }
        .phone-input-container .flag-dropdown:hover,
        .phone-input-container .flag-dropdown.open {
          background: transparent !important;
        }
        .phone-input-container .selected-flag {
          background: transparent !important;
          border-radius: 10px 0 0 10px !important;
          padding: 0 6px 0 12px !important;
          display: flex !important;
          align-items: center !important;
          height: 100% !important;
          width: auto !important;
        }
        .phone-input-container .selected-flag:hover {
          background-color: rgba(0, 0, 0, 0.04) !important;
        }
        .phone-input-container .selected-flag .flag {
          position: relative !important;
          top: auto !important;
          margin-top: 0 !important;
        }
        .phone-input-container .selected-flag .arrow {
          position: relative !important;
          top: auto !important;
          left: auto !important;
          margin-left: 6px !important;
          margin-top: 0 !important;
        }
        .phone-input-container .flag-dropdown.open {
          z-index: 9999999 !important;
        }
        .phone-input-container .country-list {
          z-index: 9999999 !important;
          position: absolute !important;
          background: #ffffff !important;
          border: 1px solid #e5e7eb !important;
          border-radius: 12px !important;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.15), 0 8px 10px -6px rgba(0, 0, 0, 0.1) !important;
        }
      `}</style>

      <div
        className="cl-overlay fixed inset-0 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto"
        style={{ zIndex: 999999, background: "rgba(2,8,23,.85)", backdropFilter: "blur(8px)" }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setAdmissionOpen(false);
            localStorage.setItem("admission_popup_closed_time", Date.now().toString());
          }
        }}
      >
        <Toaster position="top-center" richColors toastOptions={{ style: { zIndex: 9999999 } }} />

        <div
          className="cl-modal relative w-full overflow-hidden rounded-3xl shadow-2xl bg-white"
          style={{ maxWidth: 950, maxHeight: "95vh" }}
        >
          <button
            onClick={() => {
              setAdmissionOpen(false);
              localStorage.setItem("admission_popup_closed_time", Date.now().toString());
            }}
            className="cl-close-btn absolute right-3 top-3 sm:right-4 sm:top-4 z-50 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-white/90 shadow-md border border-gray-200"
            aria-label="Close"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>

          <div className="flex flex-col lg:flex-row">
            
            {/* ══════════ LEFT PANEL ══════════ */}
            <div className="hidden lg:flex lg:w-5/12 bg-blue-50 flex-col items-center justify-center p-8 border-r border-gray-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10">
                 <svg width="200" height="200" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><path fill="#2563EB" d="M45.7,-76.1C58.9,-69.3,69.2,-55.4,78.2,-40.8C87.2,-26.2,94.9,-11,94.3,3.9C93.7,18.8,84.8,33.4,74.5,46C64.2,58.6,52.5,69.2,38.8,75.4C25.1,81.6,9.4,83.4,-5.4,80.5C-20.2,77.6,-34.1,70,-46.7,60.2C-59.3,50.4,-70.6,38.4,-78.2,23.8C-85.8,9.2,-89.7,-8,-84.9,-22.4C-80.1,-36.8,-66.6,-48.4,-52.7,-55.1C-38.8,-61.8,-24.5,-63.6,-9.7,-69.1C5.1,-74.6,20.2,-83.8,32.5,-82.9C44.8,-82.1,45.7,-76.1,45.7,-76.1Z" transform="translate(100 100)" /></svg>
              </div>
              <div className="relative z-10 text-center">
                <div className="bg-white p-4 rounded-2xl shadow-sm mb-6 inline-block">
                  <GraduationCap className="h-12 w-12 text-blue-600" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-3">Register Now To Apply</h2>
                <p className="text-gray-600 mb-8">Get expert counselling and instant updates from top colleges.</p>
                <div className="space-y-4 text-left">
                  {BENEFITS.map((item, i) => (
                    <div key={i} className="flex items-start gap-3 bg-white p-3 rounded-xl shadow-sm border border-gray-100">
                      <CheckCircle className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                      <p className="text-sm text-gray-700">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ══════════ RIGHT PANEL (FORM) ══════════ */}
            <div className="bg-white p-4 sm:p-6 lg:p-8 w-full lg:w-7/12 relative overflow-y-auto max-h-[92dvh] sm:max-h-[90vh] text-foreground">

              {!user ? (
                /* ─── GUEST LEAD FORM ─── */
                <div className="mt-2">
                  <div className="mb-6 lg:hidden">
                    <h2 className="text-2xl font-bold text-gray-900">Register Now</h2>
                    <p className="text-sm text-gray-500">Get expert counselling for top colleges.</p>
                  </div>
                  <form onSubmit={handleGuestSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name */}
                      <div className="relative">
                        <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input required type="text" placeholder="Full Name" value={guestData.name} onChange={(e) => setGuestData({ ...guestData, name: e.target.value })} className="cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-gray-400 bg-gray-50 border-gray-200" />
                      </div>
                      {/* Email */}
                      <div className="relative">
                        <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input required type="email" placeholder="Email Address" value={guestData.email} onChange={(e) => setGuestData({ ...guestData, email: e.target.value })} className="cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-gray-400 bg-gray-50 border-gray-200" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-[80]">
                      {/* Mobile */}
                      <div className="relative phone-input-container z-[80]">
                        <PhoneInput country={"in"} value={guestData.mobile} onChange={(phone) => setGuestData({ ...guestData, mobile: phone })} inputProps={{ required: true, placeholder: "Mobile Number" }} buttonStyle={{ border: "none", background: "transparent" }} dropdownStyle={{ zIndex: 9999999 }} />
                      </div>
                      
                      {/* Preferred State */}
                      <div className="relative z-[70]">
                        <CustomDropdown
                          value={formData.state}
                          onChange={(val) => setFormData({ ...formData, state: val })}
                          options={states.map(s => s.isoCode)}
                          placeholder="Preferred College State"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 relative z-[50]">
                       {/* Stream Interested */}
                      <div className="relative z-[50]">
                        <CustomDropdown value={guestData.stream} onChange={(val) => setGuestData({ ...guestData, stream: val })} options={apiStreams.length > 0 ? apiStreams : ['Engineering', 'Management', 'Science', 'Arts', 'Commerce', 'Medical', 'Law']} placeholder="Stream Interested" />
                      </div>
                      {/* Level Interested */}
                      <div className="relative z-[40]">
                        <CustomDropdown value={guestData.level} onChange={(val) => setGuestData({ ...guestData, level: val })} options={['UG', 'PG', 'Diploma', 'PhD', 'Certificate']} placeholder="Level Interested" />
                      </div>
                    </div>

                    {/* Preferred College */}
                    <div className="relative">
                      <Building className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input type="text" placeholder="Preferred College (Optional)" value={guestData.collegeName} onChange={(e) => setGuestData({ ...guestData, collegeName: e.target.value })} className="cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-gray-400 bg-gray-50 border-gray-200" />
                    </div>
                    
                    {/* Checkboxes */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-start gap-3">
                        <input type="checkbox" id="ageConfirm" checked={guestData.ageConfirm} onChange={(e) => setGuestData({ ...guestData, ageConfirm: e.target.checked })} required className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
                        <label htmlFor="ageConfirm" className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                          I confirm that I am 18 years of age or older.
                        </label>
                      </div>
                      <div className="flex items-start gap-3">
                        <input type="checkbox" id="termsConfirm" checked={guestData.termsConfirm} onChange={(e) => setGuestData({ ...guestData, termsConfirm: e.target.checked })} required className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-blue-600 focus:ring-blue-600" />
                        <label htmlFor="termsConfirm" className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                          I agree to the <Link href="/terms-and-conditions" className="text-blue-600 hover:underline">Terms &amp; Conditions</Link> and <Link href="/privacy-policy" className="text-blue-600 hover:underline">Privacy Policy</Link>, and provide consent to be contacted for promotion via WhatsApp, sms, mail, etc.
                        </label>
                      </div>
                    </div>

                    <Button className="w-full mt-4 h-12 text-sm font-bold bg-[#FF7900] hover:bg-[#e66d00] text-white shadow-md transition-colors" type="submit" loading={isSubmitting}>
                      SUBMIT
                    </Button>
                    
                    <div className="text-center mt-6">
                      <p className="text-sm text-gray-600">
                        Already have an account? <Link href="/login" className="text-blue-600 font-semibold hover:underline">Login Now</Link>
                      </p>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="w-full">


              <div className="mb-6">
                <h2 className="mb-1 text-xl sm:text-2xl lg:text-3xl font-bold text-foreground pr-8 sm:pr-0">Admission Form</h2>
                <p className="text-xs sm:text-sm text-muted-foreground">Fill out your profile and upload documents once.</p>
              </div>

              {/* Step bar */}
              <div className="mb-5 flex items-center gap-1">
                {(["Details & Preferences", "Upload Documents"] as const).map((label, i) => {
                  const n = i + 1;
                  const isDone = step > n;
                  const isActive = step === n;
                  return (
                    <div key={n} className="flex flex-1 items-center gap-1">
                      <div className={`cl-step-dot ${isDone ? "done" : isActive ? "active" : ""}`}>
                        {isDone ? <CheckCircle className="h-3 w-3" /> : n}
                      </div>
                      <span className="text-[11px] font-medium" style={{ color: isActive ? "#2563eb" : isDone ? "#10b981" : "#9ca3af" }}>
                        {label}
                      </span>
                      {n < 2 && (
                        <div className="ml-1 h-0.5 flex-1 rounded-full" style={{ background: step > n ? "#10b981" : "#e5e7eb" }} />
                      )}
                    </div>
                  );
                })}
              </div>

              {/* ─── STEP 1 ─── */}
              {step === 1 && (
                <form onSubmit={handleNextStep} className="space-y-4">

                  {/* Name */}
                  <div className="relative">
                    <User className={`absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${focusedField === "fullName" ? "text-primary-500" : "text-muted-foreground"}`} />
                    <input
                      name="fullName"
                      type="text"
                      placeholder="Full Name"
                      required
                      value={formData.fullName}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("fullName")}
                      onBlur={() => setFocusedField(null)}
                      className="cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-muted-foreground"
                    />
                  </div>

                  {/* Email */}
                  <div className="relative">
                    <Mail className={`absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${focusedField === "email" ? "text-primary-500" : "text-muted-foreground"}`} />
                    <input
                      name="email"
                      type="email"
                      placeholder="Email Address"
                      required
                      readOnly={!!user}
                      disabled={!!user}
                      value={formData.email}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("email")}
                      onBlur={() => setFocusedField(null)}
                      className={`cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-muted-foreground ${!!user ? "bg-gray-50 cursor-not-allowed opacity-75" : ""}`}
                    />
                  </div>

                  {/* Mobile with PhoneInput */}
                  <div className="relative phone-input-container z-[80]">
                    <PhoneInput
                      country={"in"}
                      value={formData.mobile}
                      onChange={(phone) => setFormData((p) => ({ ...p, mobile: phone }))}
                      inputProps={{
                        name: "mobile",
                        required: true,
                        placeholder: "Mobile Number",
                      }}
                      buttonStyle={{
                        border: "none",
                        background: "transparent",
                      }}
                      dropdownStyle={{
                        zIndex: 9999999,
                      }}
                    />
                  </div>

                  {/* College & Course Name */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="relative">
                      <Building className={`absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${focusedField === "collegeName" ? "text-primary-500" : "text-muted-foreground"}`} />
                      <input
                        name="collegeName"
                        type="text"
                        placeholder="Preferred College (Optional)"
                        value={formData.collegeName}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("collegeName")}
                        onBlur={() => setFocusedField(null)}
                        className="cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-muted-foreground"
                      />
                    </div>
                    <div className="relative">
                      <BookOpen className={`absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors ${focusedField === "courseName" ? "text-primary-500" : "text-muted-foreground"}`} />
                      <input
                        name="courseName"
                        type="text"
                        placeholder="Preferred Course (Optional)"
                        value={formData.courseName}
                        onChange={handleChange}
                        onFocus={() => setFocusedField("courseName")}
                        onBlur={() => setFocusedField(null)}
                        className="cl-input h-11 sm:h-12 w-full rounded-xl pl-11 pr-4 text-sm placeholder:text-muted-foreground"
                      />
                    </div>
                  </div>

                  {/* Country / State / District / City — Stacked (1 per row) */}
                  <div className="grid grid-cols-1 gap-3">

                    {/* Country */}
                    <CustomDropdown
                      value={
                        countries.find((c) => c.isoCode === formData.country)?.name || ""
                      }
                      onChange={(val) => {
                        const selected = countries.find((c) => c.name === val);
                        setFormData((p) => ({
                          ...p,
                          country: selected?.isoCode || "",
                          state: "",
                          district: "",
                          city: "",
                        }));
                      }}
                      options={countries.map((c) => c.name)}
                      placeholder="Country"
                    />

                    {/* State */}
                    <CustomDropdown
                      value={
                        states.find((s) => s.isoCode === formData.state)?.name || ""
                      }
                      onChange={(val) => {
                        const selected = states.find((s) => s.name === val);
                        setFormData((p) => ({
                          ...p,
                          state: selected?.isoCode || "",
                          district: "",
                          city: "",
                        }));
                      }}
                      options={states.map((s) => s.name)}
                      placeholder="State"
                      disabled={!formData.country}
                    />

                    {/* District */}
                    <CustomDropdown
                      value={formData.district}
                      onChange={(val) =>
                        setFormData((p) => ({ ...p, district: val }))
                      }
                      options={districts}
                      placeholder="District"
                      disabled={!formData.state}
                    />

                    {/* City */}
                    <CustomDropdown
                      value={formData.city}
                      onChange={(val) =>
                        setFormData((p) => ({ ...p, city: val }))
                      }
                      options={cities.map((c) => c.name)}
                      placeholder="City"
                      disabled={!formData.state}
                    />
                  </div>

                  {/* Stream Preferences */}
                  <div>
                    <p className="mb-3 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Select Stream / Level</p>
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                      {STREAMS.map(({ label, value, Icon }) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, stream: value }))}
                          className={`cl-stream-card ${formData.stream === value ? "selected" : ""}`}
                        >
                          <Icon className={`h-5 w-5 transition-colors ${formData.stream === value ? "text-primary" : "text-muted-foreground"}`} />
                          <span className={`text-xs font-semibold transition-colors ${formData.stream === value ? "text-primary" : "text-muted-foreground"}`}>
                            {label}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Budget Preferences */}
                  <div>
                    <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">Annual Budget</p>
                    <p className="mb-2 text-lg sm:text-xl font-bold text-primary">
                      {BUDGET_OPTIONS.find((b) => b.value === formData.budget)?.label ?? "Select budget"}
                      <span className="ml-1 text-sm font-normal text-muted-foreground">per year</span>
                    </p>
                    <input
                      type="range"
                      min={0}
                      max={BUDGET_OPTIONS.length - 1}
                      step={1}
                      value={BUDGET_OPTIONS.findIndex((b) => b.value === formData.budget)}
                      onChange={(e) => setFormData((p) => ({ ...p, budget: BUDGET_OPTIONS[+e.target.value].value }))}
                      className="mb-1 w-full accent-blue-600"
                    />
                    <div className="mb-3 flex justify-between">
                      {BUDGET_OPTIONS.map((b) => (
                        <span key={b.value} className="text-[9px] text-muted-foreground">{b.short}</span>
                      ))}
                    </div>
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-1.5 sm:gap-2">
                      {BUDGET_OPTIONS.map((b) => (
                        <button
                          key={b.value}
                          type="button"
                          onClick={() => setFormData((p) => ({ ...p, budget: b.value }))}
                          className={`cl-budget-tag ${formData.budget === b.value ? "selected" : ""}`}
                        >
                          {b.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Consent */}
                  <div className="flex items-start gap-2.5 rounded-xl p-3 sm:p-4" style={{ background: "#f8faff", border: "1px solid #e8eefb" }}>
                    <input
                      type="checkbox"
                      name="consent"
                      id="consent"
                      checked={formData.consent}
                      onChange={handleChange}
                      required
                      className="mt-1 h-4 w-4 shrink-0 accent-blue-600"
                    />
                    <label htmlFor="consent" className="text-[11px] sm:text-[11.5px] leading-snug sm:leading-relaxed text-muted-foreground cursor-pointer select-none">
                      I authorize the College Launcher team to contact me with updates and notifications via Email,
                      SMS, WhatsApp and Call. This will override the registry on DND / NDNC.
                    </label>
                  </div>

                  <Button variant="primary" size="lg" type="submit" className="w-full">
                    <span>Proceed to Upload Documents</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </form>
              )}

              {/* ─── STEP 2 ─── */}
              {step === 2 && (
                <form onSubmit={handleFinalSubmit} className="space-y-5">
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-foreground mb-1">Upload Required Documents</p>
                    <p className="text-xs text-muted-foreground">Please upload copies of your academic documents for profile verification.</p>
                  </div>

                  <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-1">
                    {DOCUMENT_TYPES.map((doc) => {
                      const existing = (draft.documents || []).find((d) => d.type === doc.type);
                      return (
                        <DocumentUpload
                          key={doc.type}
                          documentType={doc.type}
                          label={doc.label}
                          required={doc.required}
                          existingDocument={existing}
                          onUpload={handleDocumentUpload}
                          onDelete={handleDocumentDelete}
                        />
                      );
                    })}
                  </div>

                  <Button variant="primary" size="lg" type="submit" className="w-full" disabled={isSubmitting} loading={isSubmitting}>
                    <span>Complete & Save Admission Form</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>

                  <Button type="button" size="default" variant="ghost"
                    className="w-full border border-border rounded-xl py-3 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary"
                    onClick={() => setStep(1)}
                  >
                    ← Back to Details
                  </Button>
                </form>
              )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
