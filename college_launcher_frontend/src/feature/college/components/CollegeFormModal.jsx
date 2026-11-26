"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreateCollege, useUpdateCollege } from "../hooks/useCollege";
import { useCreateCollegeRep, useUpdateCollegeRep, useCollegeDraft, useSaveCollegeDraft, useDeleteCollegeDraft } from "../../college-dashboard/hooks/useCollegeProfile";
import { useAuthContext } from "@/provider/AuthContext";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import toast from "react-hot-toast";
import { Country, State, City } from "country-state-city";
import CustomSearchableDropdown from "@/shared/components/ui/CustomSearchableDropdown";
import {
  RiCloseLine, RiBuildingLine, RiMailLine, RiPhoneLine, RiGlobalLine,
  RiMapPinLine, RiBookLine, RiMoneyRupeeCircleLine, RiCalendarLine,
  RiAddLine, RiDeleteBinLine, RiStarLine, RiImageLine, RiTeamLine,
  RiTrophyLine, RiMedalLine, RiQuestionLine, RiNewspaperLine,
  RiScholarshipLine, RiUserLine, RiCheckLine, RiListCheck,
  RiBarChartLine, RiFileTextLine, RiGalleryLine, RiSettings3Line
} from "react-icons/ri";

// ─── Zod Schemas ──────────────────────────────────────────────────────────────
const courseSchema = z.object({
  name:            z.string().optional(),
  fees:            z.number().min(0).optional(),
  minFees:         z.number().optional(),
  maxFees:         z.number().optional(),
  duration:        z.string().optional(),
  seats:           z.number().min(0).optional(),
  mode:            z.enum(["full_time", "part_time", "distance", "online"]).optional(),
  eligibility:     z.string().optional(),
  entranceExams:   z.string().optional(),
  specializations: z.string().optional(),
  studyMode:       z.string().optional(),
  highlights:      z.string().optional(),
});

const cutoffSchema = z.object({
  programName:  z.string().optional(),
  openingRank:  z.number().optional(),
  closingRank:  z.number().optional(),
  category:     z.string().optional(),
  year:         z.number().optional(),
  exam:         z.string().optional(),
});

const placementStatSchema = z.object({
  year:              z.number().optional(),
  level:             z.string().optional(),
  highestPackage:    z.number().optional(),
  averagePackage:    z.number().optional(),
  medianPackage:     z.number().optional(),
  totalStudents:     z.number().optional(),
  studentsPlaced:    z.number().optional(),
  companiesVisited:  z.number().optional(),
  offersTotal:       z.number().optional(),
  placementPercentage: z.number().optional(),
});

const reviewSchema = z.object({
  reviewerName:     z.string().optional(),
  course:           z.string().optional(),
  batch:            z.string().optional(),
  rating:           z.number().min(1).max(5).optional(),
  infraRating:      z.number().optional(),
  facultyRating:    z.number().optional(),
  placementRating:  z.number().optional(),
  hostelRating:     z.number().optional(),
  comment:          z.string().optional(),
  isVerified:       z.boolean().optional(),
});

const faqSchema = z.object({
  question: z.string().optional(),
  answer:   z.string().optional(),
});

const newsSchema = z.object({
  title:    z.string().optional(),
  content:  z.string().optional(),
  date:     z.string().optional(),
  isPinned: z.boolean().optional(),
});

const scholarshipSchema = z.object({
  name:        z.string().optional(),
  description: z.string().optional(),
  amount:      z.number().optional(),
  eligibility: z.string().optional(),
  deadline:    z.string().optional(),
});

const eventSchema = z.object({
  course:      z.string().optional(),
  title:       z.string().optional(),
  date:        z.string().optional(),
  status:      z.enum(["upcoming", "expired"]).optional(),
  isConfirmed: z.boolean().optional(),
});

const rankingSchema = z.object({
  body:     z.string().optional(),
  rank:     z.number().optional(),
  year:     z.number().optional(),
  category: z.string().optional(),
});

const specialtySchema = z.object({
  icon:        z.string().optional(),
  label:       z.string().optional(),
  title:       z.string().optional(),
  description: z.string().optional(),
});

const gallerySchema = z.object({
  url:     z.string().optional().or(z.literal("")),
  caption: z.string().optional().or(z.literal("")),
  type:    z.enum(["campus", "hostel", "sports", "lab", "library", "other"]).optional().or(z.literal("")),
});

const cutoffTableSchema = z.object({
  programName:  z.string().optional(),
  openingRank:  z.number().optional(),
  closingRank:  z.number().optional(),
  category:     z.string().optional(),
  year:         z.number().optional(),
  exam:         z.string().optional(),
});

const collegeSchema = z.object({
  name:                  z.string().optional(),
  slug:                  z.string().optional(),
  email:                 z.string().optional().optional().or(z.literal("")),
  phone:                 z.string().optional(),
  website:               z.string().optional().or(z.literal("")),
  logo:                  z.string().optional().or(z.literal("")),
  bannerImage:           z.string().optional().or(z.literal("")),
  brochureUrl:          z.string().optional().or(z.literal("")),
  description:           z.string().optional(),
  type:                  z.enum(["government", "private", "deemed", "autonomous", "central"]).optional(),
  establishedYear:       z.number().optional(),
  affiliatedUniversity:  z.string().optional(),
  accreditation:         z.string().optional(),
  approvedBy:            z.string().optional(),
  genderAccepted:        z.enum(["coed", "boys_only", "girls_only"]).optional(),
  campusSize:            z.string().optional(),
  totalFaculty:          z.number().optional(),
  totalStudents:         z.number().optional(),
  hostelAvailable:       z.boolean().optional(),
  entranceExamsAccepted: z.string().optional(),
  location: z.object({
    street:  z.string().optional(),
    city:    z.string().optional(),
    state:   z.string().optional(),
    country: z.string().optional(),
    pincode: z.string().optional(),
  }).optional(),
  ranking:     z.number().optional(),
  nirfRanking: z.number().optional(),
  nirfYear:    z.number().optional(),
  rankings:    z.array(rankingSchema).optional(),
  courses: z.array(courseSchema).optional(),
  facilities: z.string().optional(),
  placementPercentage: z.number().optional(),
  averagePackage:      z.number().optional(),
  medianPackage:       z.number().optional(),
  highestPackage:      z.number().optional(),
  topRecruiters:       z.string().optional(),
  placementStats:      z.array(placementStatSchema).optional(),
  internshipHighestStipend: z.number().optional(),
  internshipAverageStipend: z.number().optional(),
  internshipTotalStudents:  z.number().optional(),
  internshipCompanies:      z.number().optional(),
  avgFeePerYear: z.number().optional(),
  specialties: z.array(specialtySchema).optional(),
  applicationProcess: z.string().optional(),
  cutoffs: z.array(cutoffTableSchema).optional(),
  events:    z.array(eventSchema).optional(),
  schedules: z.string().optional(),
  gallery: z.array(gallerySchema).optional(),
  reviews:         z.array(reviewSchema).optional(),
  overallRating:   z.number().optional(),
  infraRating:     z.number().optional(),
  facultyRating:   z.number().optional(),
  placementRating: z.number().optional(),
  hostelRating:    z.number().optional(),
  faqs: z.array(faqSchema).optional(),
  newsUpdates: z.array(newsSchema).optional(),
  scholarships: z.array(scholarshipSchema).optional(),
  notableAlumni: z.string().optional(),
  status:            z.enum(["pending", "approved", "rejected", "suspended"]).optional(),
  isVerified:        z.boolean().optional(),
  contractStartDate: z.string().optional(),
  contractEndDate:   z.string().optional(),
  billingCycle:      z.enum(["monthly", "quarterly", "half_yearly", "yearly"]).optional(),
  listingFee:        z.number().optional(),
});

// ─── Tab config ───────────────────────────────────────────────────────────────
const TABS = [
  { id: "basic",       label: "Basic Info",    icon: RiBuildingLine },
  { id: "location",    label: "Location",      icon: RiMapPinLine },
  { id: "courses",     label: "Courses",       icon: RiBookLine },
  { id: "placements",  label: "Placements",    icon: RiTrophyLine },
  { id: "rankings",    label: "Rankings",      icon: RiMedalLine },
  { id: "admission",   label: "Admission",     icon: RiListCheck },
  { id: "events",      label: "Events",        icon: RiCalendarLine },
  { id: "specialties", label: "Specialties",   icon: RiStarLine },
  { id: "gallery",     label: "Gallery",       icon: RiGalleryLine },
  { id: "reviews",     label: "Reviews",       icon: RiUserLine },
  { id: "faqs",        label: "FAQs",          icon: RiQuestionLine },
  { id: "news",        label: "News",          icon: RiNewspaperLine },
  { id: "scholarship", label: "Scholarships",  icon: RiFileTextLine },
  { id: "settings",    label: "Settings",      icon: RiSettings3Line },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const SectionHeading = ({ children }) => (
  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3 mt-1 flex items-center gap-2">
    <span className="flex-1 h-px bg-gray-100" />
    {children}
    <span className="flex-1 h-px bg-gray-100" />
  </h3>
);

const Label = ({ children, required }) => (
  <label className="text-xs font-semibold text-gray-600 block mb-1">
    {children}{required && <span className="text-rose-500 ml-0.5">*</span>}
  </label>
);

const Textarea = React.forwardRef(({ label, rows = 3, placeholder, error, ...props }, ref) => (
  <div className="space-y-1">
    {label && <Label>{label}</Label>}
    <textarea
      ref={ref}
      rows={rows}
      placeholder={placeholder}
      className={`w-full bg-white border ${error ? "border-rose-400" : "border-gray-200"} text-gray-900 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm resize-none`}
      {...props}
    />
    {error && <p className="text-xs text-rose-500">{error}</p>}
  </div>
));
Textarea.displayName = "Textarea";

const Select = React.forwardRef(({ label, options, ...props }, ref) => (
  <div className="space-y-1">
    {label && <Label>{label}</Label>}
    <select
      ref={ref}
      className="w-full bg-white border border-gray-200 text-gray-900 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 outline-none text-sm h-[38px]"
      {...props}
    >
      {options.map(o => (
        <option key={o.value} value={o.value}>{o.label}</option>
      ))}
    </select>
  </div>
));
Select.displayName = "Select";

const SimpleList = ({ value = "", onChange, placeholder }) => {
  const items = value ? value.split(",").map(s => s.trim()).filter(Boolean) : [];
  const [input, setInput] = useState("");
  const add = () => {
    if (!input.trim()) return;
    onChange([...items, input.trim()].join(", "));
    setInput("");
  };
  const remove = (i) => {
    const copy = [...items]; copy.splice(i, 1);
    onChange(copy.join(", "));
  };
  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && (e.preventDefault(), add())}
          placeholder={placeholder}
          className="flex-1 bg-white border border-gray-200 text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="button" onClick={add} className="px-3 py-2 bg-blue-50 text-blue-600 rounded-lg text-sm font-semibold hover:bg-blue-100">Add</button>
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-medium">
            {item}
            <button type="button" onClick={() => remove(i)} className="text-blue-400 hover:text-blue-700">×</button>
          </span>
        ))}
      </div>
    </div>
  );
};

// ─── Image Preview Component ──────────────────────────────────────────────────
const ImagePreview = ({ file, existingUrl }) => {
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) {
      if (preview !== null) {
        const timer = setTimeout(() => setPreview(null), 0);
        return () => clearTimeout(timer);
      }
      return;
    }
    const url = URL.createObjectURL(file);
    const timer = setTimeout(() => setPreview(url), 0);
    return () => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
    };
  }, [file, preview]);
  const src = preview || existingUrl;
  if (!src) return null;
  return (
    <div className="mt-2 relative inline-block">
      <img src={src} alt="preview" className="h-16 w-auto rounded-lg border border-gray-200 object-cover" />
      {preview && <span className="absolute -top-1 -right-1 bg-green-500 text-white text-[10px] px-1 rounded-full">new</span>}
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const CollegeFormModal = ({ isOpen, onClose, initialData = null }) => {
  const { user } = useAuthContext();
  const userRole = typeof user?.role === 'string' ? user.role : user?.role?.value;
  const isSuperAdmin = userRole === "super_admin" || userRole === "admin";

  const adminCreateMutation = useCreateCollege();
  const adminUpdateMutation = useUpdateCollege();
  const repCreateMutation = useCreateCollegeRep();
  const repUpdateMutation = useUpdateCollegeRep();

  const collegeId = initialData?._id || null;
  const { data: draftResponse, refetch: refetchDraft } = useCollegeDraft(collegeId);
  const saveDraftMutation = useSaveCollegeDraft();
  const deleteDraftMutation = useDeleteCollegeDraft();

  const createMutation = isSuperAdmin ? adminCreateMutation : repCreateMutation;
  const updateMutation = isSuperAdmin ? adminUpdateMutation : repUpdateMutation;

  const filteredTabs = TABS.filter(tab => isSuperAdmin ? true : tab.id !== "settings");

  const isEdit = !!initialData;
  const [activeTab, setActiveTab] = useState("basic");
  const [showDraftPrompt, setShowDraftPrompt] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState(null);

  // File states (for previews)
  const [logoFile, setLogoFile]     = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [brochureFile, setBrochureFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);

  // File refs
  const logoFileRef    = React.useRef(null);
  const bannerFileRef  = React.useRef(null);
  const brochureFileRef = React.useRef(null);
  const galleryFileRef = React.useRef(null);

  const { register, handleSubmit, formState: { errors, isDirty }, reset, setValue, control, watch } = useForm({
    // resolver: zodResolver(collegeSchema),
    defaultValues: {
      type: "private",
      genderAccepted: "coed",
      status: "pending",
      location: { country: "India" },
      courses: [],
      cutoffs: [],
      placementStats: [],
      reviews: [],
      faqs: [],
      newsUpdates: [],
      scholarships: [],
      events: [],
      gallery: [],
      specialties: [],
      rankings: [],
    }
  });

  const watchedCountry = watch("location.country");
  const watchedState = watch("location.state");

  const countries = useMemo(() => Country.getAllCountries(), []);

  const selectedCountryObj = useMemo(() => {
    if (!watchedCountry) return null;
    return (
      countries.find((c) => c.isoCode === watchedCountry) ||
      countries.find((c) => c.name.toLowerCase() === watchedCountry.toLowerCase())
    );
  }, [countries, watchedCountry]);

  const states = useMemo(() => {
    return selectedCountryObj ? State.getStatesOfCountry(selectedCountryObj.isoCode) : [];
  }, [selectedCountryObj]);

  const selectedStateObj = useMemo(() => {
    if (!watchedState || !selectedCountryObj) return null;
    return (
      states.find((s) => s.isoCode === watchedState) ||
      states.find((s) => s.name.toLowerCase() === watchedState.toLowerCase())
    );
  }, [states, watchedState, selectedCountryObj]);

  const cities = useMemo(() => {
    return selectedCountryObj && selectedStateObj
      ? City.getCitiesOfState(selectedCountryObj.isoCode, selectedStateObj.isoCode)
      : [];
  }, [selectedCountryObj, selectedStateObj]);

  // Field arrays
  const courses      = useFieldArray({ control, name: "courses" });
  const cutoffs      = useFieldArray({ control, name: "cutoffs" });
  const placStats    = useFieldArray({ control, name: "placementStats" });
  const reviews      = useFieldArray({ control, name: "reviews" });
  const faqs         = useFieldArray({ control, name: "faqs" });
  const news         = useFieldArray({ control, name: "newsUpdates" });
  const scholarships = useFieldArray({ control, name: "scholarships" });
  const events       = useFieldArray({ control, name: "events" });
  const gallery      = useFieldArray({ control, name: "gallery" });
  const specialties  = useFieldArray({ control, name: "specialties" });
  const rankings     = useFieldArray({ control, name: "rankings" });

  const arrToStr = (val) => Array.isArray(val) ? val.join(", ") : (val || "");

  useEffect(() => {
    // Reset file states on modal open/close
    setLogoFile(null);
    setBannerFile(null);
    setGalleryFiles([]);
    if (logoFileRef.current)    logoFileRef.current.value    = "";
    if (bannerFileRef.current)  bannerFileRef.current.value  = "";
    if (brochureFileRef.current) brochureFileRef.current.value = "";
    if (galleryFileRef.current) galleryFileRef.current.value = "";

    if (initialData) {
      const d = initialData;
      setValue("name",                  d.name || "");
      setValue("slug",                  d.slug || "");
      setValue("email",                 d.email || "");
      setValue("phone",                 d.phone || "");
      setValue("website",               d.website || "");
      setValue("logo",                  d.logo || "");
      setValue("bannerImage",           d.bannerImage || "");
    setValue("brochureUrl",           d.brochureUrl || "");
      setValue("description",           d.description || "");
      setValue("type",                  d.type || "private");
      setValue("establishedYear",       d.establishedYear);
      setValue("affiliatedUniversity",  d.affiliatedUniversity || "");
      setValue("accreditation",         arrToStr(d.accreditation));
      setValue("approvedBy",            arrToStr(d.approvedBy));
      setValue("genderAccepted",        d.genderAccepted || "coed");
      setValue("campusSize",            d.campusSize || "");
      setValue("totalFaculty",          d.totalFaculty);
      setValue("totalStudents",         d.totalStudents);
      setValue("hostelAvailable",       d.hostelAvailable || false);
      setValue("entranceExamsAccepted", arrToStr(d.entranceExamsAccepted));
      setValue("location.street",  d.location?.street || "");
      setValue("location.city",    d.location?.city || "");
      setValue("location.state",   d.location?.state || "");
      setValue("location.country", d.location?.country || "India");
      setValue("location.pincode", d.location?.pincode || "");
      setValue("ranking",      d.ranking);
      setValue("nirfRanking",  d.nirfRanking);
      setValue("nirfYear",     d.nirfYear);
      setValue("placementPercentage",  d.placementPercentage);
      setValue("averagePackage",       d.averagePackage);
      setValue("medianPackage",        d.medianPackage);
      setValue("highestPackage",       d.highestPackage);
      setValue("topRecruiters",        arrToStr(d.topRecruiters));
      setValue("internshipHighestStipend", d.internshipStats?.highestStipend);
      setValue("internshipAverageStipend", d.internshipStats?.averageStipend);
      setValue("internshipTotalStudents",  d.internshipStats?.totalStudents);
      setValue("internshipCompanies",      d.internshipStats?.companiesParticipated);
      setValue("avgFeePerYear", d.avgFeePerYear);
      setValue("facilities",    arrToStr(d.facilities));
      setValue("applicationProcess", Array.isArray(d.applicationProcess) ? d.applicationProcess.join("\n") : (d.applicationProcess || ""));
      setValue("notableAlumni", arrToStr(d.notableAlumni));
      setValue("overallRating",   d.overallRating);
      setValue("infraRating",     d.infraRating);
      setValue("facultyRating",   d.facultyRating);
      setValue("placementRating", d.placementRating);
      setValue("hostelRating",    d.hostelRating);
      setValue("status",            d.status || "pending");
      setValue("isVerified",        d.isVerified || false);
      setValue("contractStartDate", d.contractStartDate ? d.contractStartDate.split("T")[0] : "");
      setValue("contractEndDate",   d.contractEndDate ? d.contractEndDate.split("T")[0] : "");
      setValue("billingCycle",      d.billingCycle || "");
      setValue("listingFee",        d.listingFee);
      courses.replace((d.courses || []).map(c => ({ ...c, entranceExams: arrToStr(c.entranceExams), specializations: arrToStr(c.specializations), highlights: arrToStr(c.highlights) })));
      cutoffs.replace(d.cutoffs || []);
      placStats.replace(d.placementStats || []);
      reviews.replace(d.reviews || []);
      faqs.replace(d.faqs || []);
      news.replace((d.newsUpdates || []).map(n => ({ ...n, date: n.date ? n.date.split("T")[0] : "" })));
      scholarships.replace((d.scholarships || []).map(s => ({ ...s, deadline: s.deadline ? s.deadline.split("T")[0] : "" })));
      events.replace(d.events || []);
      gallery.replace(d.gallery || []);
      specialties.replace(d.specialties || []);
      rankings.replace(d.rankings || []);
    } else {
      reset({ type: "private", genderAccepted: "coed", status: "pending", location: { country: "India" }, courses: [], cutoffs: [], placementStats: [], reviews: [], faqs: [], newsUpdates: [], scholarships: [], events: [], gallery: [], specialties: [], rankings: [] });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData, isOpen]);

  const watchedValues = watch();

  // Show prompt if draft exists
  useEffect(() => {
    if (isOpen && draftResponse?.formData) {
      setShowDraftPrompt(true);
    } else {
      setShowDraftPrompt(false);
    }
  }, [isOpen, draftResponse]);

  // Debounced auto-save
  useEffect(() => {
    if (!isOpen || !isDirty || !watchedValues?.name) return;

    const delayDebounce = setTimeout(() => {
      setIsAutoSaving(true);
      saveDraftMutation.mutate(
        { collegeId, formData: watchedValues },
        {
          onSuccess: () => {
            setIsAutoSaving(false);
            setLastSavedTime(new Date());
          },
          onError: () => {
            setIsAutoSaving(false);
          }
        }
      );
    }, 5000); // Auto-save after 5 seconds of inactivity

    return () => clearTimeout(delayDebounce);
  }, [watchedValues, isDirty, isOpen, collegeId, saveDraftMutation]);

  const handleRestoreDraft = () => {
    if (draftResponse?.formData) {
      const d = draftResponse.formData;
      setValue("name",                  d.name || "");
      setValue("slug",                  d.slug || "");
      setValue("email",                 d.email || "");
      setValue("phone",                 d.phone || "");
      setValue("website",               d.website || "");
      setValue("logo",                  d.logo || "");
      setValue("bannerImage",           d.bannerImage || "");
      setValue("description",           d.description || "");
      setValue("type",                  d.type || "private");
      setValue("establishedYear",       d.establishedYear);
      setValue("affiliatedUniversity",  d.affiliatedUniversity || "");
      setValue("accreditation",         arrToStr(d.accreditation));
      setValue("approvedBy",            arrToStr(d.approvedBy));
      setValue("genderAccepted",        d.genderAccepted || "coed");
      setValue("campusSize",            d.campusSize || "");
      setValue("totalFaculty",          d.totalFaculty);
      setValue("totalStudents",         d.totalStudents);
      setValue("hostelAvailable",       d.hostelAvailable || false);
      setValue("entranceExamsAccepted", arrToStr(d.entranceExamsAccepted));
      setValue("location.street",  d.location?.street || "");
      setValue("location.city",    d.location?.city || "");
      setValue("location.state",   d.location?.state || "");
      setValue("location.country", d.location?.country || "India");
      setValue("location.pincode", d.location?.pincode || "");
      setValue("ranking",      d.ranking);
      setValue("nirfRanking",  d.nirfRanking);
      setValue("nirfYear",     d.nirfYear);
      setValue("placementPercentage",  d.placementPercentage);
      setValue("averagePackage",       d.averagePackage);
      setValue("medianPackage",        d.medianPackage);
      setValue("highestPackage",       d.highestPackage);
      setValue("topRecruiters",        arrToStr(d.topRecruiters));
      setValue("internshipHighestStipend", d.internshipStats?.highestStipend);
      setValue("internshipAverageStipend", d.internshipStats?.averageStipend);
      setValue("internshipTotalStudents",  d.internshipStats?.totalStudents);
      setValue("internshipCompanies",      d.internshipStats?.companiesParticipated);
      setValue("avgFeePerYear", d.avgFeePerYear);
      setValue("facilities",    arrToStr(d.facilities));
      setValue("applicationProcess", Array.isArray(d.applicationProcess) ? d.applicationProcess.join("\n") : (d.applicationProcess || ""));
      setValue("notableAlumni", arrToStr(d.notableAlumni));
      setValue("overallRating",   d.overallRating);
      setValue("infraRating",     d.infraRating);
      setValue("facultyRating",   d.facultyRating);
      setValue("placementRating", d.placementRating);
      setValue("hostelRating",    d.hostelRating);
      setValue("status",            d.status || "pending");
      setValue("isVerified",        d.isVerified || false);
      setValue("contractStartDate", d.contractStartDate ? d.contractStartDate.split("T")[0] : "");
      setValue("contractEndDate",   d.contractEndDate ? d.contractEndDate.split("T")[0] : "");
      setValue("billingCycle",      d.billingCycle || "");
      setValue("listingFee",        d.listingFee);
      courses.replace((d.courses || []).map(c => ({ ...c, entranceExams: arrToStr(c.entranceExams), specializations: arrToStr(c.specializations), highlights: arrToStr(c.highlights) })));
      cutoffs.replace(d.cutoffs || []);
      placStats.replace(d.placementStats || []);
      reviews.replace(d.reviews || []);
      faqs.replace(d.faqs || []);
      news.replace((d.newsUpdates || []).map(n => ({ ...n, date: n.date ? n.date.split("T")[0] : "" })));
      scholarships.replace((d.scholarships || []).map(s => ({ ...s, deadline: s.deadline ? s.deadline.split("T")[0] : "" })));
      events.replace(d.events || []);
      gallery.replace(d.gallery || []);
      specialties.replace(d.specialties || []);
      rankings.replace(d.rankings || []);
      toast.success("Draft restored successfully!");
    }
    setShowDraftPrompt(false);
  };

  const handleDiscardDraft = () => {
    deleteDraftMutation.mutate(collegeId, {
      onSuccess: () => {
        toast.success("Draft discarded.");
        refetchDraft();
      },
      onError: () => {
        toast.error("Failed to discard draft.");
      }
    });
    setShowDraftPrompt(false);
  };

  if (!isOpen) return null;

  const strToArr = (val) => typeof val === "string" ? val.split(",").map(s => s.trim()).filter(Boolean) : (val || []);

  // ─── Build the final payload ─────────────────────────────────────────────
  // Converts form data into the shape backend expects.
  // If any file is selected → returns FormData (multipart).
  // Otherwise → returns plain JSON object.
  const buildPayload = (data) => {
    // 1. Normalise array/string fields
    const d = { ...data };
    d.accreditation         = strToArr(d.accreditation);
    d.approvedBy            = strToArr(d.approvedBy);
    d.entranceExamsAccepted = strToArr(d.entranceExamsAccepted);
    d.facilities            = strToArr(d.facilities);
    d.topRecruiters         = strToArr(d.topRecruiters);
    d.notableAlumni         = strToArr(d.notableAlumni);
    d.applicationProcess    = d.applicationProcess
      ? d.applicationProcess.split("\n").map(s => s.trim()).filter(Boolean)
      : [];

    if (d.courses) {
      d.courses = d.courses.map(c => ({
        ...c,
        entranceExams:   strToArr(c.entranceExams),
        specializations: strToArr(c.specializations),
        highlights:      strToArr(c.highlights),
      }));
    }

    // Build internshipStats object and remove flat fields
    d.internshipStats = {
      highestStipend:        d.internshipHighestStipend,
      averageStipend:        d.internshipAverageStipend,
      totalStudents:         d.internshipTotalStudents,
      companiesParticipated: d.internshipCompanies,
    };
    delete d.internshipHighestStipend;
    delete d.internshipAverageStipend;
    delete d.internshipTotalStudents;
    delete d.internshipCompanies;

    // 2. Check if any file was selected
    const hasLogo    = logoFileRef.current?.files?.length > 0;
    const hasBanner  = bannerFileRef.current?.files?.length > 0;
    const hasBrochure = brochureFileRef.current?.files?.length > 0;
    const hasGallery = galleryFileRef.current?.files?.length > 0;

    if (hasLogo) {
      delete d.logo;
    }
    if (hasBanner) {
      delete d.bannerImage;
    }

    if (!hasLogo && !hasBanner && !hasGallery) {
      // No files → send as JSON (Content-Type: application/json)
      return d;
    }

    // 3. Files present → build multipart FormData.
    //    Backend's parseCollegeBody() will JSON.parse these strings.
    const fd = new FormData();

    // Fields that must be JSON-stringified (nested objects / arrays)
    const JSON_FIELDS = new Set([
      "location", "internshipStats", "placementStats", "courses", "gallery",
      "rankings", "specialties", "cutoffs", "events", "faqs", "newsUpdates",
      "scholarships", "accreditation", "approvedBy", "entranceExamsAccepted",
      "facilities", "topRecruiters", "applicationProcess", "notableAlumni",
      "reviews",
    ]);

    Object.keys(d).forEach(key => {
      const val = d[key];
      if (val === undefined || val === null || val === "") return;

      if (JSON_FIELDS.has(key)) {
        // Always stringify arrays and objects so backend can JSON.parse them
        fd.append(key, JSON.stringify(val));
      } else if (typeof val === "boolean") {
        fd.append(key, String(val));
      } else {
        fd.append(key, val);
      }
    });

    // 4. Attach image files (field names must match upload.middleware.js)
    if (hasLogo) {
      fd.append("logo", logoFileRef.current.files[0]);
    }
    if (hasBanner) {
      fd.append("banner", bannerFileRef.current.files[0]);
    }
    if (brochureFileRef.current?.files?.length > 0) {
      fd.append("brochure", brochureFileRef.current.files[0]);
    }
    if (hasGallery) {
      // Gallery files — backend maps req.uploadedFiles.gallery[]
      Array.from(galleryFileRef.current.files).forEach((file) => {
        fd.append("gallery", file);   // multer.array("gallery", 10) collects all "gallery" entries
      });
    }

    return fd;
  };

  const onSubmit = (data) => {
    const submitData = buildPayload(data);

    if (isEdit) {
      updateMutation.mutate({ id: initialData._id, data: submitData }, {
        onSuccess: () => { toast.success("College updated successfully"); onClose(); },
        onError:   (e) => toast.error(e?.response?.data?.message || "Failed to update college"),
      });
    } else {
      createMutation.mutate(submitData, {
        onSuccess: () => { toast.success("College created successfully"); reset(); onClose(); },
        onError:   (e) => toast.error(e?.response?.data?.message || "Failed to create college"),
      });
    }
  };

  const inputCls = "w-full bg-white border border-gray-200 text-gray-900 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 h-[38px]";
  const numInput = (fieldName, placeholder, opts = {}) => (
    <input type="number" placeholder={placeholder} className={inputCls}
      {...register(fieldName, { valueAsNumber: true, ...opts })} />
  );
  const textInput = (fieldName, placeholder) => (
    <input type="text" placeholder={placeholder} className={inputCls}
      {...register(fieldName)} />
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/50 backdrop-blur-sm">
      <Card className="w-full max-w-5xl p-0 overflow-hidden shadow-2xl border border-gray-100 max-h-[95vh] flex flex-col">

        {/* ── Header ── */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white shrink-0">
          <div>
            <h2 className="text-lg font-black text-gray-900 tracking-tight">
              {isEdit ? `Edit College — ${initialData.name}` : "Add New College"}
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">Fill all sections to match your public listing page</p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors">
            <RiCloseLine className="text-xl" />
          </button>
        </div>

        {/* ── Tab bar ── */}
        <div className="flex overflow-x-auto border-b border-gray-100 bg-gray-50 shrink-0 tab-scrollbar">
          {filteredTabs.map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold whitespace-nowrap transition-all border-b-2 ${
                activeTab === tab.id
                  ? "border-blue-600 text-blue-700 bg-white"
                  : "border-transparent text-gray-500 hover:text-gray-800 hover:bg-white"
              }`}
            >
              <tab.icon className="text-sm" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Draft Recovery Alert ── */}
        {showDraftPrompt && (
          <div className="bg-amber-50 border-b border-amber-100 px-6 py-4 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 text-amber-700 rounded-lg">
                <RiNewspaperLine className="text-xl" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-900">Unsaved draft found!</p>
                <p className="text-xs text-amber-600 mt-0.5">
                  We saved progress from {new Date(draftResponse.lastSavedAt).toLocaleString()}. Do you want to restore it?
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="px-3 py-1.5 text-xs font-semibold text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleRestoreDraft}
                className="px-3 py-1.5 text-xs font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-all shadow-sm shadow-amber-200"
              >
                Restore Draft
              </button>
            </div>
          </div>
        )}

        {/* ── Form body ── */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-5">

            {/* ════════ BASIC INFO ════════ */}
            {activeTab === "basic" && (
              <div className="space-y-4">
                <SectionHeading>College Identity</SectionHeading>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label required>College Name</Label>
                    {textInput("name", "e.g. IIT Delhi")}
                    {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name.message}</p>}
                  </div>
                  <div>
                    <Label>URL Slug</Label>
                    {textInput("slug", "iit-delhi")}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>College Type</Label>
                    <select className={inputCls} {...register("type")}>
                      <option value="private">Private</option>
                      <option value="government">Government</option>
                      <option value="central">Central</option>
                      <option value="deemed">Deemed</option>
                      <option value="autonomous">Autonomous</option>
                    </select>
                  </div>
                  <div>
                    <Label>Gender Accepted</Label>
                    <select className={inputCls} {...register("genderAccepted")}>
                      <option value="coed">Co-ed</option>
                      <option value="boys_only">Boys Only</option>
                      <option value="girls_only">Girls Only</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><Label>Email</Label>{textInput("email", "info@college.edu.in")}</div>
                  <div><Label>Phone</Label>{textInput("phone", "+91 9999999999")}</div>
                  <div><Label>Website</Label>{textInput("website", "https://college.edu.in")}</div>
                </div>

                <SectionHeading>Media</SectionHeading>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Logo</Label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        ref={logoFileRef}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className={inputCls}
                        onChange={e => setLogoFile(e.target.files?.[0] || null)}
                      />
                      <ImagePreview file={logoFile} existingUrl={isEdit ? initialData?.logo : null} />
                      <input type="hidden" {...register("logo")} />
                    </div>
                  </div>
                  <div>
                    <Label>Banner Image</Label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        ref={bannerFileRef}
                        accept="image/jpeg,image/jpg,image/png,image/webp"
                        className={inputCls}
                        onChange={e => setBannerFile(e.target.files?.[0] || null)}
                      />
                      <ImagePreview file={bannerFile} existingUrl={isEdit ? initialData?.bannerImage : null} />
                      <input type="hidden" {...register("bannerImage")} />
                    </div>
                  </div>
                </div>

                <SectionHeading>About</SectionHeading>
                <Textarea label="Description / About" rows={4} placeholder="Full description about the institution..." {...register("description")} />

                <SectionHeading>Institution Details</SectionHeading>
                <div className="grid grid-cols-3 gap-4">
                  <div><Label>Established Year</Label>{numInput("establishedYear", "1959")}</div>
                  <div><Label>Campus Size</Label>{textInput("campusSize", "630 Acres")}</div>
                  <div><Label>Total Faculty</Label>{numInput("totalFaculty", "550")}</div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div><Label>Total Students</Label>{numInput("totalStudents", "9700")}</div>
                  <div><Label>Affiliated University</Label>{textInput("affiliatedUniversity", "University of Delhi")}</div>
                  <div>
                    <Label>Hostel Available</Label>
                    <label className="flex items-center gap-2 mt-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-blue-600" {...register("hostelAvailable")} />
                      <span className="text-sm text-gray-700">Yes, hostel is available</span>
                    </label>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Accreditation (comma separated)</Label>
                    <Controller name="accreditation" control={control} render={({ field }) => (
                      <SimpleList value={field.value} onChange={field.onChange} placeholder="e.g. NAAC A++" />
                    )} />
                  </div>
                  <div>
                    <Label>Approved By (comma separated)</Label>
                    <Controller name="approvedBy" control={control} render={({ field }) => (
                      <SimpleList value={field.value} onChange={field.onChange} placeholder="e.g. UGC, AICTE" />
                    )} />
                  </div>
                </div>
                <div>
                  <Label>Entrance Exams Accepted</Label>
                  <Controller name="entranceExamsAccepted" control={control} render={({ field }) => (
                    <SimpleList value={field.value} onChange={field.onChange} placeholder="e.g. JEE Main, GATE, CAT" />
                  )} />
                </div>
                <div>
                  <Label>Facilities</Label>
                  <Controller name="facilities" control={control} render={({ field }) => (
                    <SimpleList value={field.value} onChange={field.onChange} placeholder="e.g. Library, Hostel, Sports" />
                  )} />
                </div>
                <div>
                  <Label>Average Fee Per Year (₹)</Label>
                  {numInput("avgFeePerYear", "112000")}
                </div>
                <div>
                  <Label>Notable Alumni</Label>
                  <Controller name="notableAlumni" control={control} render={({ field }) => (
                    <SimpleList value={field.value} onChange={field.onChange} placeholder="e.g. Dr. APJ Abdul Kalam" />
                  )} />
                </div>
              </div>
            )}

            {/* ════════ LOCATION ════════ */}
            {activeTab === "location" && (
              <div className="space-y-4">
                <SectionHeading>College Address</SectionHeading>
                <div>
                  <Label>Street Address</Label>
                  {textInput("location.street", "North Campus Road")}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <CustomSearchableDropdown
                    label="Country"
                    value={selectedCountryObj?.name || ""}
                    onChange={(val) => {
                      const matched = countries.find((c) => c.name === val);
                      setValue("location.country", matched?.isoCode || "");
                      setValue("location.state", "");
                      setValue("location.city", "");
                    }}
                    options={countries.map((c) => c.name)}
                    placeholder="Select Country"
                  />
                  <CustomSearchableDropdown
                    label="State"
                    value={selectedStateObj?.name || ""}
                    onChange={(val) => {
                      const matched = states.find((s) => s.name === val);
                      setValue("location.state", matched?.isoCode || "");
                      setValue("location.city", "");
                    }}
                    options={states.map((s) => s.name)}
                    placeholder="Select State"
                    disabled={!watchedCountry}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <CustomSearchableDropdown
                    label="City"
                    value={watchedState && selectedStateObj ? (watch("location.city") || "") : ""}
                    onChange={(val) => {
                      setValue("location.city", val);
                    }}
                    options={cities.map((c) => c.name)}
                    placeholder="Select City"
                    disabled={!watchedState}
                  />
                  <div>
                    <Label>Pincode</Label>
                    {textInput("location.pincode", "110001")}
                  </div>
                </div>
              </div>
            )}

            {/* ════════ COURSES ════════ */}
            {activeTab === "courses" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionHeading>Courses Offered</SectionHeading>
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => courses.append({ name: "", fees: undefined, duration: "", seats: undefined, mode: "full_time", eligibility: "", entranceExams: "", specializations: "", studyMode: "Regular", highlights: "" })}>
                    <RiAddLine className="mr-1" /> Add Course
                  </Button>
                </div>
                {courses.fields.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No courses added yet.</div>
                )}
                {courses.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">Course #{i + 1}</span>
                      <button type="button" onClick={() => courses.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2"><Label required>Course Name</Label><input className={inputCls} placeholder="B.Tech. (Bachelor of Technology)" {...register(`courses.${i}.name`)} /></div>
                      <div>
                        <Label>Mode</Label>
                        <select className={inputCls} {...register(`courses.${i}.mode`)}>
                          <option value="full_time">Full Time</option>
                          <option value="part_time">Part Time</option>
                          <option value="distance">Distance</option>
                          <option value="online">Online</option>
                        </select>
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div><Label>Duration</Label><input className={inputCls} placeholder="4 Years" {...register(`courses.${i}.duration`)} /></div>
                      <div><Label>Seats</Label><input type="number" className={inputCls} placeholder="120" {...register(`courses.${i}.seats`, { valueAsNumber: true })} /></div>
                      <div><Label>Min Fees (₹)</Label><input type="number" className={inputCls} placeholder="200000" {...register(`courses.${i}.minFees`, { valueAsNumber: true })} /></div>
                      <div><Label>Max Fees (₹)</Label><input type="number" className={inputCls} placeholder="231000" {...register(`courses.${i}.maxFees`, { valueAsNumber: true })} /></div>
                    </div>
                    <div><Label>Eligibility</Label><textarea rows={2} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none" placeholder="Class 12 PCM with 60%, valid JEE rank..." {...register(`courses.${i}.eligibility`)} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Entrance Exams</Label><input className={inputCls} placeholder="JEE Main, JEE Advanced" {...register(`courses.${i}.entranceExams`)} /></div>
                      <div><Label>Specializations</Label><input className={inputCls} placeholder="CSE, ECE, Mechanical" {...register(`courses.${i}.specializations`)} /></div>
                    </div>
                    <div><Label>Highlights</Label><input className={inputCls} placeholder="Top ranked, 100% placement" {...register(`courses.${i}.highlights`)} /></div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ PLACEMENTS ════════ */}
            {activeTab === "placements" && (
              <div className="space-y-5">
                <SectionHeading>Summary Statistics</SectionHeading>
                <div className="grid grid-cols-4 gap-4">
                  <div><Label>Highest Package (₹)</Label>{numInput("highestPackage", "8400000")}</div>
                  <div><Label>Average Package (₹)</Label>{numInput("averagePackage", "2200000")}</div>
                  <div><Label>Median Package (₹)</Label>{numInput("medianPackage", "1960000")}</div>
                  <div><Label>Placement %</Label>{numInput("placementPercentage", "80")}</div>
                </div>
                <div>
                  <Label>Top Recruiters</Label>
                  <Controller name="topRecruiters" control={control} render={({ field }) => (
                    <SimpleList value={field.value} onChange={field.onChange} placeholder="e.g. Google, Microsoft, Apple" />
                  )} />
                </div>

                <SectionHeading>Internship Statistics</SectionHeading>
                <div className="grid grid-cols-4 gap-4">
                  <div><Label>Total Students</Label>{numInput("internshipTotalStudents", "67")}</div>
                  <div><Label>Companies</Label>{numInput("internshipCompanies", "24")}</div>
                  <div><Label>Highest Stipend (₹)</Label>{numInput("internshipHighestStipend", "250000")}</div>
                  <div><Label>Average Stipend (₹)</Label>{numInput("internshipAverageStipend", "112000")}</div>
                </div>

                <SectionHeading>Year-wise Placement Stats</SectionHeading>
                <div className="flex justify-end mb-2">
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => placStats.append({ year: new Date().getFullYear(), level: "UG" })}>
                    <RiAddLine className="mr-1" /> Add Year
                  </Button>
                </div>
                {placStats.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-green-600 uppercase tracking-wider">Year #{i + 1}</span>
                      <button type="button" onClick={() => placStats.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div><Label>Year</Label><input type="number" className={inputCls} placeholder="2024" {...register(`placementStats.${i}.year`, { valueAsNumber: true })} /></div>
                      <div><Label>Level</Label><select className={inputCls} {...register(`placementStats.${i}.level`)}><option value="UG">UG</option><option value="PG">PG</option><option value="MBA">MBA</option></select></div>
                      <div><Label>Highest Pkg (₹)</Label><input type="number" className={inputCls} {...register(`placementStats.${i}.highestPackage`, { valueAsNumber: true })} /></div>
                      <div><Label>Average Pkg (₹)</Label><input type="number" className={inputCls} {...register(`placementStats.${i}.averagePackage`, { valueAsNumber: true })} /></div>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div><Label>Median Pkg (₹)</Label><input type="number" className={inputCls} {...register(`placementStats.${i}.medianPackage`, { valueAsNumber: true })} /></div>
                      <div><Label>Students Placed</Label><input type="number" className={inputCls} {...register(`placementStats.${i}.studentsPlaced`, { valueAsNumber: true })} /></div>
                      <div><Label>Companies</Label><input type="number" className={inputCls} {...register(`placementStats.${i}.companiesVisited`, { valueAsNumber: true })} /></div>
                      <div><Label>Placement %</Label><input type="number" className={inputCls} {...register(`placementStats.${i}.placementPercentage`, { valueAsNumber: true })} /></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ RANKINGS ════════ */}
            {activeTab === "rankings" && (
              <div className="space-y-4">
                <SectionHeading>Primary Rankings</SectionHeading>
                <div className="grid grid-cols-3 gap-4">
                  <div><Label>Overall Ranking</Label>{numInput("ranking", "1")}</div>
                  <div><Label>NIRF Ranking</Label>{numInput("nirfRanking", "1")}</div>
                  <div><Label>NIRF Year</Label>{numInput("nirfYear", "2024")}</div>
                </div>
                <SectionHeading>All Rankings (QS, THE, NIRF, etc.)</SectionHeading>
                <div className="flex justify-end mb-2">
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => rankings.append({ body: "", rank: undefined, year: new Date().getFullYear(), category: "" })}>
                    <RiAddLine className="mr-1" /> Add Ranking
                  </Button>
                </div>
                {rankings.fields.map((field, i) => (
                  <div key={field.id} className="p-3 bg-white rounded-xl border border-gray-200">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold text-yellow-600 uppercase tracking-wider">Ranking #{i + 1}</span>
                      <button type="button" onClick={() => rankings.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div><Label>Body</Label><input className={inputCls} placeholder="NIRF" {...register(`rankings.${i}.body`)} /></div>
                      <div><Label>Rank</Label><input type="number" className={inputCls} placeholder="1" {...register(`rankings.${i}.rank`, { valueAsNumber: true })} /></div>
                      <div><Label>Year</Label><input type="number" className={inputCls} placeholder="2024" {...register(`rankings.${i}.year`, { valueAsNumber: true })} /></div>
                      <div><Label>Category</Label><input className={inputCls} placeholder="Overall / Engineering" {...register(`rankings.${i}.category`)} /></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ ADMISSION ════════ */}
            {activeTab === "admission" && (
              <div className="space-y-5">
                <SectionHeading>Application Process (one step per line)</SectionHeading>
                <Textarea rows={6} placeholder={"1. Check eligibility\n2. Register on website\n3. Fill form\n4. Upload documents\n5. Pay fee"} {...register("applicationProcess")} />
                <SectionHeading>Cutoff Table</SectionHeading>
                <div className="flex justify-end mb-2">
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => cutoffs.append({ programName: "", openingRank: undefined, closingRank: undefined, category: "General", year: new Date().getFullYear(), exam: "JEE Advanced" })}>
                    <RiAddLine className="mr-1" /> Add Row
                  </Button>
                </div>
                {cutoffs.fields.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          {["Program","Exam","Category","Year","Opening","Closing",""].map(h => (
                            <th key={h} className="text-left p-2 border border-gray-200 font-semibold text-gray-600">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {cutoffs.fields.map((field, i) => (
                          <tr key={field.id} className="hover:bg-gray-50">
                            <td className="p-1 border border-gray-200"><input className="w-full text-xs border-0 outline-none bg-transparent px-1" placeholder="B.Tech CSE" {...register(`cutoffs.${i}.programName`)} /></td>
                            <td className="p-1 border border-gray-200"><input className="w-full text-xs border-0 outline-none bg-transparent px-1" placeholder="JEE Advanced" {...register(`cutoffs.${i}.exam`)} /></td>
                            <td className="p-1 border border-gray-200"><input className="w-full text-xs border-0 outline-none bg-transparent px-1" placeholder="General" {...register(`cutoffs.${i}.category`)} /></td>
                            <td className="p-1 border border-gray-200"><input type="number" className="w-full text-xs border-0 outline-none bg-transparent px-1" placeholder="2025" {...register(`cutoffs.${i}.year`, { valueAsNumber: true })} /></td>
                            <td className="p-1 border border-gray-200"><input type="number" className="w-full text-xs border-0 outline-none bg-transparent px-1" placeholder="79" {...register(`cutoffs.${i}.openingRank`, { valueAsNumber: true })} /></td>
                            <td className="p-1 border border-gray-200"><input type="number" className="w-full text-xs border-0 outline-none bg-transparent px-1" placeholder="171" {...register(`cutoffs.${i}.closingRank`, { valueAsNumber: true })} /></td>
                            <td className="p-1 border border-gray-200 text-center"><button type="button" onClick={() => cutoffs.remove(i)} className="text-rose-400 hover:text-rose-600">×</button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-6 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No cutoff data.</div>
                )}
              </div>
            )}

            {/* ════════ EVENTS ════════ */}
            {activeTab === "events" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionHeading>Dates & Events</SectionHeading>
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => events.append({ course: "", title: "", date: "", status: "upcoming", isConfirmed: true })}>
                    <RiAddLine className="mr-1" /> Add Event
                  </Button>
                </div>
                {events.fields.length === 0 && <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No events added.</div>}
                {events.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-purple-500 uppercase tracking-wider">Event #{i + 1}</span>
                      <button type="button" onClick={() => events.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div><Label>Course</Label><input className={inputCls} placeholder="B.Tech" {...register(`events.${i}.course`)} /></div>
                      <div className="col-span-2"><Label>Title</Label><input className={inputCls} placeholder="JEE Advanced Registration" {...register(`events.${i}.title`)} /></div>
                      <div><Label>Date</Label><input className={inputCls} placeholder="April 23, 2026" {...register(`events.${i}.date`)} /></div>
                    </div>
                    <div className="flex items-center gap-6">
                      <div>
                        <Label>Status</Label>
                        <select className={inputCls} {...register(`events.${i}.status`)}>
                          <option value="upcoming">Upcoming</option>
                          <option value="expired">Expired</option>
                        </select>
                      </div>
                      <label className="flex items-center gap-2 mt-4 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 accent-blue-600" {...register(`events.${i}.isConfirmed`)} />
                        <span className="text-sm text-gray-600">Confirmed</span>
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ SPECIALTIES ════════ */}
            {activeTab === "specialties" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionHeading>College Specialties / USPs</SectionHeading>
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => specialties.append({ icon: "🏆", label: "", title: "", description: "" })}>
                    <RiAddLine className="mr-1" /> Add Specialty
                  </Button>
                </div>
                {specialties.fields.length === 0 && <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No specialties added.</div>}
                {specialties.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-orange-500 uppercase tracking-wider">Specialty #{i + 1}</span>
                      <button type="button" onClick={() => specialties.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-4 gap-3">
                      <div><Label>Icon</Label><input className={inputCls} placeholder="🏆" {...register(`specialties.${i}.icon`)} /></div>
                      <div><Label>Label</Label><input className={inputCls} placeholder="Rankings" {...register(`specialties.${i}.label`)} /></div>
                      <div className="col-span-2"><Label>Title</Label><input className={inputCls} placeholder="National Top Ranking" {...register(`specialties.${i}.title`)} /></div>
                    </div>
                    <div><Label>Description</Label><input className={inputCls} placeholder="Rank #1 Nationally..." {...register(`specialties.${i}.description`)} /></div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ GALLERY ════════ */}
            {activeTab === "gallery" && (
              <div className="space-y-4">
                <SectionHeading>Gallery Images</SectionHeading>

                <Card className="p-4 border-2 border-dashed border-blue-300 bg-blue-50">
                  <Label>Upload Multiple Images (max 10)</Label>
                  <p className="text-xs text-gray-500 mb-2">Selecting files here will upload them when you save. Existing URL-based images below are preserved.</p>
                  <input
                    type="file"
                    ref={galleryFileRef}
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    multiple
                    className={inputCls}
                    onChange={e => setGalleryFiles(Array.from(e.target.files || []))}
                  />
                  {galleryFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-3">
                      {galleryFiles.map((f, i) => (
                        <div key={i} className="relative">
                          <img src={URL.createObjectURL(f)} alt={f.name} className="h-14 w-14 object-cover rounded-lg border border-blue-200" />
                          <span className="absolute bottom-0 left-0 right-0 text-[9px] bg-black/50 text-white text-center rounded-b-lg truncate px-1">{f.name}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>

                <div className="flex items-center justify-between mt-2">
                  <h3 className="text-sm font-semibold text-gray-700">Existing Images</h3>
                </div>
                <div className="space-y-3">
                  {gallery.fields.map((field, i) => (
                    <div key={field.id} className="flex gap-4 p-4 bg-white rounded-xl border border-gray-200 items-start">
                      <div className="shrink-0 relative">
                        <img src={field.url} alt={field.caption || "Gallery"} className="h-20 w-20 object-cover rounded-lg border border-gray-200" />
                        <input type="hidden" {...register(`gallery.${i}.url`)} />
                      </div>
                      <div className="flex-1 grid grid-cols-2 gap-3">
                        <div>
                          <Label>Type</Label>
                          <select className={inputCls} {...register(`gallery.${i}.type`)}>
                            <option value="campus">Campus</option>
                            <option value="hostel">Hostel</option>
                            <option value="sports">Sports</option>
                            <option value="lab">Lab</option>
                            <option value="library">Library</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div>
                          <Label>Caption</Label>
                          <input className={inputCls} placeholder="Caption..." {...register(`gallery.${i}.caption`)} />
                        </div>
                      </div>
                      <div className="shrink-0 pt-6">
                        <button type="button" onClick={() => gallery.remove(i)} className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors" title="Delete image">
                          <RiDeleteBinLine className="text-lg" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
                {gallery.fields.length === 0 && galleryFiles.length === 0 && (
                  <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No gallery images. Upload files above.</div>
                )}
              </div>
            )}

            {/* ════════ REVIEWS ════════ */}
            {activeTab === "reviews" && (
              <div className="space-y-5">
                <SectionHeading>Overall Ratings</SectionHeading>
                <div className="grid grid-cols-5 gap-4">
                  <div><Label>Overall</Label>{numInput("overallRating", "4.8")}</div>
                  <div><Label>Infrastructure</Label>{numInput("infraRating", "4.6")}</div>
                  <div><Label>Faculty</Label>{numInput("facultyRating", "4.7")}</div>
                  <div><Label>Placement</Label>{numInput("placementRating", "4.6")}</div>
                  <div><Label>Hostel</Label>{numInput("hostelRating", "4.5")}</div>
                </div>
                <SectionHeading>Student Reviews</SectionHeading>
                <div className="flex justify-end mb-2">
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => reviews.append({ reviewerName: "", course: "", batch: "", rating: 5, comment: "", isVerified: false })}>
                    <RiAddLine className="mr-1" /> Add Review
                  </Button>
                </div>
                {reviews.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-teal-500 uppercase tracking-wider">Review #{i + 1}</span>
                      <button type="button" onClick={() => reviews.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      <div><Label>Name</Label><input className={inputCls} placeholder="Raunak Gond" {...register(`reviews.${i}.reviewerName`)} /></div>
                      <div><Label>Course</Label><input className={inputCls} placeholder="B.Tech CSE" {...register(`reviews.${i}.course`)} /></div>
                      <div><Label>Batch</Label><input className={inputCls} placeholder="2020" {...register(`reviews.${i}.batch`)} /></div>
                    </div>
                    <div className="grid grid-cols-5 gap-3">
                      {["rating","infraRating","facultyRating","placementRating","hostelRating"].map((r, ri) => (
                        <div key={r}><Label>{["Overall","Infra","Faculty","Placement","Hostel"][ri]}</Label><input type="number" min="1" max="5" step="0.1" className={inputCls} {...register(`reviews.${i}.${r}`, { valueAsNumber: true })} /></div>
                      ))}
                    </div>
                    <div><Label>Comment</Label><textarea rows={2} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none" {...register(`reviews.${i}.comment`)} /></div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-blue-600" {...register(`reviews.${i}.isVerified`)} />
                      <span className="text-xs text-gray-600">✓ Verified Student</span>
                    </label>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ FAQs ════════ */}
            {activeTab === "faqs" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionHeading>Frequently Asked Questions</SectionHeading>
                  <Button type="button" size="sm" variant="outline" onClick={() => faqs.append({ question: "", answer: "" })}>
                    <RiAddLine className="mr-1" /> Add FAQ
                  </Button>
                </div>
                {faqs.fields.length === 0 && <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No FAQs added.</div>}
                {faqs.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-500 uppercase tracking-wider">FAQ #{i + 1}</span>
                      <button type="button" onClick={() => faqs.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div><Label>Question</Label><input className={inputCls} placeholder="What is the admission process?" {...register(`faqs.${i}.question`)} /></div>
                    <div><Label>Answer</Label><textarea rows={3} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none" {...register(`faqs.${i}.answer`)} /></div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ NEWS ════════ */}
            {activeTab === "news" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionHeading>Latest News & Updates</SectionHeading>
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => news.append({ title: "", content: "", date: "", isPinned: false })}>
                    <RiAddLine className="mr-1" /> Add Update
                  </Button>
                </div>
                {news.fields.length === 0 && <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No news updates.</div>}
                {news.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-500 uppercase tracking-wider">Update #{i + 1}</span>
                      <button type="button" onClick={() => news.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Title</Label><input className={inputCls} placeholder="JEE Advanced 2026 open" {...register(`newsUpdates.${i}.title`)} /></div>
                      <div><Label>Date</Label><input type="date" className={inputCls} {...register(`newsUpdates.${i}.date`)} /></div>
                    </div>
                    <div><Label>Content</Label><textarea rows={3} className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-none" {...register(`newsUpdates.${i}.content`)} /></div>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-blue-600" {...register(`newsUpdates.${i}.isPinned`)} />
                      <span className="text-xs text-gray-600">📌 Pin to top</span>
                    </label>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ SCHOLARSHIPS ════════ */}
            {activeTab === "scholarship" && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <SectionHeading>Scholarships Offered</SectionHeading>
                  <Button type="button" size="sm" variant="outline"
                    onClick={() => scholarships.append({ name: "", description: "", amount: undefined, eligibility: "", deadline: "" })}>
                    <RiAddLine className="mr-1" /> Add Scholarship
                  </Button>
                </div>
                {scholarships.fields.length === 0 && <div className="text-center py-8 text-gray-400 text-sm border-2 border-dashed border-gray-200 rounded-xl">No scholarships added.</div>}
                {scholarships.fields.map((field, i) => (
                  <div key={field.id} className="p-4 bg-white rounded-xl border border-gray-200 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider">Scholarship #{i + 1}</span>
                      <button type="button" onClick={() => scholarships.remove(i)} className="p-1 text-rose-500 hover:bg-rose-50 rounded-lg"><RiDeleteBinLine /></button>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Name</Label><input className={inputCls} placeholder="Merit Scholarship" {...register(`scholarships.${i}.name`)} /></div>
                      <div><Label>Amount (₹)</Label><input type="number" className={inputCls} placeholder="50000" {...register(`scholarships.${i}.amount`, { valueAsNumber: true })} /></div>
                    </div>
                    <div><Label>Description</Label><input className={inputCls} placeholder="Awarded to top 10% students..." {...register(`scholarships.${i}.description`)} /></div>
                    <div className="grid grid-cols-2 gap-3">
                      <div><Label>Eligibility</Label><input className={inputCls} placeholder="Min 90% in Class 12" {...register(`scholarships.${i}.eligibility`)} /></div>
                      <div><Label>Deadline</Label><input type="date" className={inputCls} {...register(`scholarships.${i}.deadline`)} /></div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ════════ SETTINGS ════════ */}
            {activeTab === "settings" && (
              <div className="space-y-5">
                <SectionHeading>Listing Status</SectionHeading>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Status</Label>
                    <select className={inputCls} {...register("status")}>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-3 mt-5">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" className="w-4 h-4 accent-blue-600" {...register("isVerified")} />
                      <span className="text-sm text-gray-700 font-medium">✓ Verified College</span>
                    </label>
                  </div>
                </div>
                <SectionHeading>Contract Details</SectionHeading>
                <div className="grid grid-cols-2 gap-4">
                  <div><Label>Contract Start</Label><input type="date" className={inputCls} {...register("contractStartDate")} /></div>
                  <div><Label>Contract End</Label><input type="date" className={inputCls} {...register("contractEndDate")} /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Billing Cycle</Label>
                    <select className={inputCls} {...register("billingCycle")}>
                      <option value="">Select...</option>
                      <option value="monthly">Monthly</option>
                      <option value="quarterly">Quarterly</option>
                      <option value="half_yearly">Half Yearly</option>
                      <option value="yearly">Yearly</option>
                    </select>
                  </div>
                  <div><Label>Listing Fee (₹)</Label>{numInput("listingFee", "50000")}</div>
                </div>
              </div>
            )}

          </div>

          {/* ── Footer ── */}
          <div className="sticky bottom-0 px-6 py-4 border-t border-gray-100 bg-white flex items-center justify-between gap-3 shadow-[0_-4px_20px_rgba(0,0,0,0.06)]">
            <div className="flex items-center gap-4">
              <div className="flex flex-col gap-1 min-w-[150px] sm:min-w-[180px]">
                <div className="flex justify-between items-center text-[10px] sm:text-xs font-bold text-gray-500">
                  <span>Step {filteredTabs.findIndex((t) => t.id === activeTab) + 1} of {filteredTabs.length}</span>
                  <span className="text-blue-600 font-semibold ml-2">
                    {filteredTabs.find((t) => t.id === activeTab)?.label}
                  </span>
                </div>
                {/* Visual Progress Bar */}
                <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${((filteredTabs.findIndex((t) => t.id === activeTab) + 1) / filteredTabs.length) * 100}%` }}
                  />
                </div>
              </div>

              {/* Auto-save Status Indicator */}
              <div className="text-xs text-gray-400 font-medium hidden sm:flex items-center gap-1.5">
                {isAutoSaving ? (
                  <>
                    <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" />
                    <span>Saving draft...</span>
                  </>
                ) : lastSavedTime ? (
                  <>
                    <span className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                    <span>Draft saved at {lastSavedTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>
                  </>
                ) : null}
              </div>
            </div>
            <div className="flex gap-3 shrink-0">
              {isDirty && (
                <Button 
                  variant="outline" 
                  type="button" 
                  onClick={() => {
                    toast.promise(
                      saveDraftMutation.mutateAsync({ collegeId, formData: watchedValues }),
                      {
                        loading: 'Saving draft...',
                        success: () => {
                          setLastSavedTime(new Date());
                          return 'Draft saved successfully!';
                        },
                        error: 'Failed to save draft.',
                      }
                    );
                  }}
                  loading={saveDraftMutation.isPending}
                >
                  Save Draft
                </Button>
              )}
              <Button variant="secondary" type="button" onClick={onClose}>Cancel</Button>
              <Button type="submit" loading={isEdit ? updateMutation.isPending : createMutation.isPending}
                className="shadow-lg shadow-blue-100 min-w-[140px]">
                {isEdit ? "Save Changes" : "Create College"}
              </Button>
            </div>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default CollegeFormModal;

