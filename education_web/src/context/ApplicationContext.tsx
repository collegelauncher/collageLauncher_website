"use client";

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from "react";
import { College, Document, Application, ApplicationDraft } from "@/types";
import { applyService } from "@/services/apply.service";
import apiClient from "@/services/apiClient";
import { useAuth } from "@/context/AuthContext";

interface ApplicationContextType {
  draft: ApplicationDraft;
  currentApplication: Application | null;
  step: ApplicationStep;
  setStep: (step: ApplicationStep) => void;
  selectColleges: (collegeIds: number[]) => void;
  setSelectedCourse: (course: string) => void;
  updateUserDetails: (data: Partial<ApplicationDraft["userDetails"]>) => void;
  addDocument: (doc: Document) => void;
  setDocuments: (docs: Document[]) => void;
  resetDraft: () => void;
  submitApplication: (verifyData?: any) => Promise<Application>;
  loadExistingApplication: () => Application | null;
  calculateTotalFee: (collegeCount?: number) => { applicationFee: number; serviceFee: number; total: number };
  getOrCreateBackendDraft: () => Promise<string>;
  backendDraftId: string | null;
  isAdmissionOpen: boolean;
  setAdmissionOpen: (open: boolean) => void;
  isLoginModalOpen: boolean;
  setLoginModalOpen: (open: boolean) => void;
  colleges: College[];
}

type ApplicationStep =
  | "landing"
  | "init"
  | "select-colleges"
  | "application-summary"
  | "documents"
  | "payment"
  | "success";

const ApplicationContext = createContext<ApplicationContextType | undefined>(undefined);

export { ApplicationContext };

const COLLEGE_FEE = 500;
const SERVICE_FEE = 99;

function mapDocTypeToBackend(type: string): string {
  switch (type) {
    case "photo": return "photo";
    case "aadhar": return "id_proof";
    case "10th_marksheet": return "marksheet_10";
    case "12th_marksheet": return "marksheet_12";
    case "income_cert": return "income_certificate";
    case "domicile": return "migration";
    case "category_cert": return "caste_certificate";
    default: return "other";
  }
}

function mapBackendDocTypeToFrontend(type: string): any {
  switch (type) {
    case "photo": return "photo";
    case "id_proof": return "aadhar";
    case "marksheet_10": return "10th_marksheet";
    case "marksheet_12": return "12th_marksheet";
    case "income_certificate": return "income_cert";
    case "migration": return "domicile";
    case "caste_certificate": return "category_cert";
    default: return "other";
  }
}

/**
 * Maps a backend college type string to the frontend union "Public" | "Private".
 * Backend values: "public", "government" → "Public"; everything else → "Private"
 */
function mapCollegeType(backendType?: string): "Public" | "Private" {
  if (!backendType) return "Private";
  const t = backendType.toLowerCase();
  if (t === "public" || t === "government") return "Public";
  return "Private";
}

/**
 * Generates a stable college slug as fallback if not present in the backend object
 */
function getCollegeSlug(coll: any): string {
  if (!coll) return "";
  if (typeof coll === "string") return coll;
  return coll.slug || (coll.name ? (coll.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + (coll.establishedYear ? `-${coll.establishedYear}` : "")) : "") || "";
}

/**
 * Maps a single raw backend college object to the frontend College shape.
 */
function mapBackendCollege(coll: any): College {
  if (!coll) {
    return {
      id: 1,
      slug: "",
      name: "College",
      description: "",
      shortDescription: "",
      image: "/placeholder.jpg",
      location: "",
      city: "",
      state: "",
      country: "India",
      type: "Private",
      category: "Engineering",
      founded: 2000,
      students: 1000,
      internationalStudents: 0,
      courses: 0,
      rating: 4.0,
      ranking: 100,
      reviews: 0,
      highlights: [],
      exams: [],
      facilities: [],
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: {
        domestic: "₹1,00,000/year",
        international: "₹2,00,000/year",
      },
    };
  }

  if (typeof coll === "string") {
    const hex = coll.replace(/[^0-9a-fA-F]/g, "").slice(-8);
    const stableId = hex ? parseInt(hex, 16) : 1;
    return {
      id: stableId,
      dbId: coll,
      slug: "",
      name: "College",
      description: "",
      shortDescription: "",
      image: "/placeholder.jpg",
      location: "",
      city: "",
      state: "",
      country: "India",
      type: "Private",
      category: "Engineering",
      founded: 2000,
      students: 1000,
      internationalStudents: 0,
      courses: 0,
      rating: 4.0,
      ranking: 100,
      reviews: 0,
      highlights: [],
      exams: [],
      facilities: [],
      admissionRequirements: [],
      applicationDeadline: "",
      tuitionFee: {
        domestic: "₹1,00,000/year",
        international: "₹2,00,000/year",
      },
    };
  }

  const rawId = coll._id || coll.dbId || coll.id || "";
  const hex = typeof rawId === "string" ? rawId.replace(/[^0-9a-fA-F]/g, "").slice(-8) : "";
  const stableId = typeof coll.id === "number" ? coll.id : (hex ? parseInt(hex, 16) : 1);

  const cityName = coll.city || coll.location?.city || (typeof coll.location === "string" ? coll.location : "") || "";
  const stateName = coll.state || coll.location?.state || "";

  return {
    id: stableId,
    dbId: coll._id || coll.dbId,
    slug: getCollegeSlug(coll),
    name: coll.name || "College",
    description: coll.description || "",
    shortDescription: coll.shortDescription || coll.description?.slice(0, 100) || "",
    image: (coll.bannerImage && typeof coll.bannerImage === "string" && coll.bannerImage.trim() !== "") 
      ? coll.bannerImage 
      : (coll.logo && typeof coll.logo === "string" && coll.logo.trim() !== "") 
        ? coll.logo 
        : (coll.image || "/placeholder.jpg"),
    bannerImage: coll.bannerImage || "",
    logo: coll.logo || "",
    location: (typeof coll.location === "string" ? coll.location : coll.location?.street) || "",
    city: cityName,
    state: stateName,
    country: coll.location?.country || coll.country || "India",
    type: mapCollegeType(coll.type),
    category: coll.category || "Engineering",
    founded: coll.establishedYear || coll.founded || 2000,
    students: coll.totalStudents || coll.students || 1000,
    internationalStudents: coll.internationalStudents || 0,
    courses: coll.courses?.length || (typeof coll.courses === "number" ? coll.courses : 0),
    rating: coll.overallRating || coll.rating || 4.0,
    ranking: coll.ranking || 100,
    reviews: coll.reviews || 0,
    highlights: Array.isArray(coll.highlights) ? coll.highlights : [],
    exams: Array.isArray(coll.entranceExamsAccepted) ? coll.entranceExamsAccepted : (Array.isArray(coll.exams) ? coll.exams : []),
    facilities: Array.isArray(coll.facilities) ? coll.facilities : [],
    admissionRequirements: Array.isArray(coll.admissionRequirements) ? coll.admissionRequirements : [],
    applicationDeadline: coll.applicationDeadline || "",
    tuitionFee: {
      domestic: coll.tuitionFee?.domestic || (coll.courses?.[0]?.fees ? `₹${coll.courses[0].fees.toLocaleString()}/year` : "₹1,00,000/year"),
      international: coll.tuitionFee?.international || "₹2,00,000/year",
    },
  };
}

export function ApplicationProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<ApplicationDraft>({
    selectedColleges: [],
    selectedCourse: "Bachelor of Technology",
    userDetails: undefined,
    documents: [],
  });
  const [currentApplication, setCurrentApplication] = useState<Application | null>(null);
  const [step, setStep] = useState<ApplicationStep>("landing");
  const [backendDraftId, setBackendDraftId] = useState<string | null>(null);
  const [apiColleges, setApiColleges] = useState<College[]>([]);
  const [isCollegesLoading, setIsCollegesLoading] = useState(true);
  const [isAdmissionOpen, setAdmissionOpen] = useState(false);
  const [isLoginModalOpen, setLoginModalOpen] = useState(false);
  const [isInitialSyncComplete, setInitialSyncComplete] = useState(false);
  const [syncedUserId, setSyncedUserId] = useState<string | null>(null);
  const { user, isLoading: authLoading } = useAuth();

  // Load backend profile user details when user changes
  useEffect(() => {
    const fetchProfileData = async () => {
      if (user) {
        try {

          const response = await apiClient.get("/student/profile");
          const studentData = response.data?.data;
          if (studentData) {
            let qualification = "";
            const ac = studentData.academicDetails;
            if (ac) {
              if (ac.graduation?.college || ac.graduation?.degree) {
                qualification = "graduate";
              } else if (ac.twelfth?.college || ac.twelfth?.percentage || ac.twelfth?.stream) {
                qualification = "12th";
              } else if (ac.tenth?.school || ac.tenth?.percentage || ac.tenth?.board) {
                qualification = "10th";
              }
            }
            if (!qualification && studentData.preferences?.streamInterest) {
              qualification = studentData.preferences.streamInterest;
            }

            const details = {
              name: studentData.userId?.name || user.name || "",
              email: studentData.userId?.email || user.email || "",
              phone: studentData.userId?.phone || user.phone || "",
              qualification: qualification || "12th",
              country: studentData.address?.country || "IN",
              state: studentData.address?.state || "",
              city: studentData.address?.city || "",
              stream: studentData.preferences?.streamInterest || "ug",
              budget: studentData.preferences?.budget?.max ? 
                (studentData.preferences.budget.max <= 100000 ? "1L" :
                 studentData.preferences.budget.max <= 300000 ? "3L" :
                 studentData.preferences.budget.max <= 500000 ? "5L" : "10L")
                : "3L"
            };

            let mappedDocs: any[] = [];
            try {
              const docResponse = await apiClient.get("/student/documents");
              const backendDocs = docResponse.data?.data?.data || docResponse.data?.data || [];
              if (Array.isArray(backendDocs)) {
                mappedDocs = backendDocs.map((d: any) => ({
                  id: d._id,
                  userId: d.studentId,
                  type: mapBackendDocTypeToFrontend(d.type),
                  name: d.name,
                  url: d.fileUrl,
                  status: d.status || "pending",
                  uploadedAt: d.createdAt || d.uploadedAt || new Date().toISOString()
                })).filter(d => d.type !== "other");
              }
            } catch (docErr) {
              console.error("Failed to fetch student documents in ApplicationContext:", docErr);
            }

            let mappedColleges: College[] = [];
            try {
              const draftRes = await apiClient.get("/student/applications/draft");
              const dbDraft = draftRes.data?.data;
              if (dbDraft && dbDraft.items && dbDraft.items.length > 0) {
                mappedColleges = dbDraft.items.map((item: any) => {
                  const dbColl = item.collegeId;
                  if (!dbColl) return null;
                  return mapBackendCollege(dbColl);
                }).filter(Boolean);
              }
            } catch (draftErr) {
              console.error("Failed to fetch student active draft in ApplicationContext:", draftErr);
            }

            const collegeIds = mappedColleges.map((c) => c.id);

            setDraft((prev) => ({
              ...prev,
              userDetails: {
                ...prev.userDetails,
                ...details
              },
              documents: mappedDocs.length > 0 ? mappedDocs : prev.documents,
              selectedColleges: collegeIds.length > 0 ? collegeIds : prev.selectedColleges
            }));
            localStorage.setItem("application_user_details", JSON.stringify(details));
            if (mappedDocs.length > 0) {
              localStorage.setItem("application_documents", JSON.stringify(mappedDocs));
            }
            if (mappedColleges.length > 0) {
              localStorage.setItem("college_data", JSON.stringify(mappedColleges));
            }
            setSyncedUserId(user.id);
          }
        } catch (err) {
          console.error("Failed to fetch student profile in ApplicationContext:", err);
        } finally {
          setInitialSyncComplete(true);
        }
      } else {
        setInitialSyncComplete(true);
      }
    };

    fetchProfileData();
  }, [user]);

  // Listen for logout (user becomes null and loading is complete) to clear cart and application data
  useEffect(() => {
    if (!authLoading && !user) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("college_data");
        localStorage.removeItem("application_documents");
        localStorage.removeItem("application_user_details");
        localStorage.removeItem("current_application");
      }
      setDraft({
        selectedColleges: [],
        selectedCourse: "Bachelor of Technology",
        userDetails: undefined,
        documents: [],
      });
      setBackendDraftId(null);
      setInitialSyncComplete(false);
      setSyncedUserId(null);
    }
  }, [user, authLoading]);

  // Load draft data from localStorage on mount to persist across refreshes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedColleges = localStorage.getItem("college_data");
    let collegeIds: number[] = [];
    if (savedColleges) {
      try {
        const collegesList = JSON.parse(savedColleges);
        collegeIds = collegesList.map((c: any) => c.id);
      } catch (e) {
        console.error("Failed to parse college_data on mount", e);
      }
    }

    const savedUserDetails = localStorage.getItem("application_user_details");
    let userDetails: any = undefined;
    if (savedUserDetails) {
      try {
        userDetails = JSON.parse(savedUserDetails);
      } catch (e) {
        console.error("Failed to parse application_user_details on mount", e);
      }
    }

    const savedDocs = localStorage.getItem("application_documents");
    let documents: any[] = [];
    if (savedDocs) {
      try {
        documents = JSON.parse(savedDocs);
      } catch (e) {
        console.error("Failed to parse application_documents on mount", e);
      }
    }

    setDraft((prev) => ({
      ...prev,
      selectedColleges: collegeIds.length > 0 ? collegeIds : prev.selectedColleges,
      userDetails: userDetails || prev.userDetails,
      documents: documents.length > 0 ? documents : prev.documents,
    }));
  }, []);

  // Fetch colleges from API on mount
  useEffect(() => {
    let isMounted = true;
    const fetchColleges = async () => {
      try {
        const listRes = await apiClient.get("/public/colleges", { params: { limit: 1000 } });
        const backendColleges = listRes.data?.data?.data || [];

        const mappedColleges = backendColleges
          .map((coll: any) => mapBackendCollege(coll))
          .filter(Boolean) as College[];

        if (isMounted) {
          setApiColleges(mappedColleges);
        }
      } catch (error) {
        console.error("Failed to fetch colleges:", error);
      } finally {
        if (isMounted) {
          setIsCollegesLoading(false);
        }
      }
    };

    fetchColleges();
    return () => {
      isMounted = false;
    };
  }, []);

  const colleges = apiColleges;

  const syncCartWithBackend = useCallback(async (localIds: number[]) => {
    if (!user) return;
    try {
      // 1. Fetch public colleges list to map local IDs to backend slugs/IDs
      const listRes = await apiClient.get("/public/colleges", { params: { limit: 1000 } });
      const backendColleges = listRes.data?.data?.data || [];

      const items = localIds.map((localId) => {
        const localColl = apiColleges.find((c) => c.id === localId);
        if (!localColl) return null;
        const match = backendColleges.find((c: any) => getCollegeSlug(c) === localColl.slug);
        if (!match) return null;

        let courseName = draft.selectedCourse || "Bachelor of Technology";
        const hasSelectedCourse = match.courses?.some(
          (c: any) => c.name.toLowerCase() === courseName.toLowerCase()
        );
        if (!hasSelectedCourse && match.courses && match.courses.length > 0) {
          courseName = match.courses[0].name;
        }

        return {
          collegeId: match._id,
          course: courseName,
        };
      }).filter(Boolean) as { collegeId: string; course: string }[];

      const createdDraft = await applyService.createOrUpdateDraft(items);
      setBackendDraftId(createdDraft._id);
    } catch (err) {
      console.error("Failed to sync cart with backend:", err);
    }
  }, [user, apiColleges, draft.selectedCourse]);

  // Sync cart changes to backend draft
  useEffect(() => {
    if (user && isInitialSyncComplete && apiColleges.length > 0 && syncedUserId === user.id) {
      syncCartWithBackend(draft.selectedColleges);
    }
  }, [draft.selectedColleges, user, isInitialSyncComplete, apiColleges, syncCartWithBackend, syncedUserId]);

  const selectColleges = useCallback((collegeIds: number[]) => {
    setDraft((prev) => ({ ...prev, selectedColleges: collegeIds }));
  }, []);

  const setSelectedCourse = useCallback((course: string) => {
    setDraft((prev) => ({ ...prev, selectedCourse: course }));
  }, []);

  const updateUserDetails = useCallback((data: Partial<ApplicationDraft["userDetails"]>) => {
    setDraft((prev) => ({ ...prev, userDetails: { ...prev.userDetails, ...data } }));
  }, []);

  const addDocument = useCallback((doc: Document) => {
    setDraft((prev) => ({ ...prev, documents: [...(prev.documents || []), doc] }));
  }, []);

  const setDocuments = useCallback((docs: Document[]) => {
    setDraft((prev) => ({ ...prev, documents: docs }));
  }, []);

  const resetDraft = useCallback(() => {
    setDraft({ selectedColleges: [], selectedCourse: "Bachelor of Technology", userDetails: undefined, documents: [] });
    setBackendDraftId(null);
    setStep("landing");
  }, []);

  const loadExistingApplication = useCallback((): Application | null => {
    if (typeof window === "undefined") return null;
    const saved = window.localStorage.getItem("current_application");
    if (saved) {
      try {
        const app = JSON.parse(saved) as Application;
        setCurrentApplication(app);
        setStep("success");
        return app;
      } catch {
        return null;
      }
    }
    return null;
  }, []);

  // Maps local college IDs to backend ObjectIds and calls draft API
  const getOrCreateBackendDraft = useCallback(async (): Promise<string> => {
    if (backendDraftId) return backendDraftId;

    let localIds = draft.selectedColleges;

    let cartColleges: any[] = [];
    if (typeof window !== "undefined") {
      try {
        cartColleges = JSON.parse(localStorage.getItem("college_data") || "[]");
      } catch (e) {
        console.error("Failed to parse college_data from localStorage", e);
      }
    }

    // Fallback if context state has not hydrated from localStorage yet
    if (!localIds || localIds.length === 0) {
      localIds = cartColleges.map((c: any) => c.id);
    }

    if (!localIds || localIds.length === 0) {
      throw new Error("No colleges selected");
    }

    // 1. Fetch public colleges list from backend to build mapping
    const listRes = await apiClient.get("/public/colleges", { params: { limit: 1000 } });
    const backendColleges = listRes.data?.data?.data || [];

    const items = localIds.map((localId) => {
      const localColl = colleges.find((c) => c.id === localId) || cartColleges.find((c: any) => c.id === localId);
      if (!localColl) return null;
      const match = backendColleges.find((c: any) => getCollegeSlug(c) === localColl.slug);
      if (!match) return null;

      // Fallback course logic: if college does not offer the selected course, use the first available course of that college
      let selectedCourse = draft.selectedCourse || "Bachelor of Technology";
      const hasSelectedCourse = match.courses?.some(
        (c: any) => c.name.toLowerCase() === selectedCourse.toLowerCase()
      );
      if (!hasSelectedCourse && match.courses && match.courses.length > 0) {
        selectedCourse = match.courses[0].name;
      }

      return {
        collegeId: match._id,
        course: selectedCourse,
      };
    }).filter(Boolean) as { collegeId: string; course: string }[];

    if (items.length === 0) {
      throw new Error("Colleges in cart could not be mapped to database records. Check if backend is seeded.");
    }

    // 2. Call draft API
    const createdDraft = await applyService.createOrUpdateDraft(items);
    setBackendDraftId(createdDraft._id);
    return createdDraft._id;
  }, [draft.selectedColleges, draft.selectedCourse, backendDraftId, colleges]);

  const submitApplication = useCallback(async (verifyData?: any): Promise<Application> => {
    if (typeof window === "undefined") {
      throw new Error("Cannot submit application during SSR");
    }

    const draftId = backendDraftId || (await getOrCreateBackendDraft());
    if (!draftId) {
      throw new Error("No active draft to pay for");
    }

    // 1. Verify Payment on backend (this auto-submits the applications)
    await applyService.verifyPayment(draftId, {
      razorpayOrderId: verifyData.razorpayOrderId,
      razorpayPaymentId: verifyData.razorpayPaymentId,
      razorpaySignature: verifyData.razorpaySignature,
      paymentId: verifyData.paymentId,
    });

    // 2. Fetch created applications
    const backendApps = await applyService.getMyApplications();

    // Use runtime `colleges` (apiColleges or staticColleges) — NOT the stale static import
    const currentDraftApps = backendApps.filter((app: any) =>
      draft.selectedColleges.some((localId) => {
        const localColl = colleges.find((c) => c.id === localId);
        return getCollegeSlug(app.collegeId) === localColl?.slug;
      })
    );

    // 3. Upload documents against the applications
    const filesToUpload = draft.documents || [];
    for (const app of currentDraftApps) {
      for (const doc of filesToUpload) {
        if (doc.file) {
          try {
            await applyService.uploadDocument(
              app._id,
              doc.file,
              mapDocTypeToBackend(doc.type),
              doc.name
            );
          } catch (uploadErr) {
            console.error(`Document upload failed for Application ${app._id}, Doc type ${doc.type}:`, uploadErr);
          }
        }
      }
    }

    // 4. Refresh and adapt
    const refreshedApps = await applyService.getMyApplications();
    const finalDraftApps = refreshedApps.filter((app: any) =>
      draft.selectedColleges.some((localId) => {
        const localColl = colleges.find((c) => c.id === localId);
        return getCollegeSlug(app.collegeId) === localColl?.slug;
      })
    );

    // Pass runtime colleges into adaptBackendApplications so it has full context
    const adaptedApp = finalDraftApps.length > 0
      ? adaptBackendApplications(finalDraftApps, colleges)
      : null;

    if (!adaptedApp) {
      throw new Error("Submission succeeded but application details could not be retrieved.");
    }

    window.localStorage.setItem("current_application", JSON.stringify(adaptedApp));
    // Clear selection
    window.localStorage.removeItem("college_data");
    window.localStorage.removeItem("application_documents");

    setCurrentApplication(adaptedApp);
    setStep("success");

    return adaptedApp;
  }, [draft, backendDraftId, getOrCreateBackendDraft, colleges]);

  const calculateTotalFee = useCallback((collegeCount?: number) => {
    const count = collegeCount !== undefined ? collegeCount : draft.selectedColleges.length;
    const applicationFee = count * COLLEGE_FEE;
    return {
      applicationFee,
      serviceFee: SERVICE_FEE,
      total: applicationFee + SERVICE_FEE,
    };
  }, [draft.selectedColleges.length]);

  return (
    <ApplicationContext.Provider
      value={{
        draft,
        currentApplication,
        step,
        setStep,
        selectColleges,
        setSelectedCourse,
        updateUserDetails,
        addDocument,
        setDocuments,
        resetDraft,
        submitApplication,
        loadExistingApplication,
        calculateTotalFee,
        getOrCreateBackendDraft,
        backendDraftId,
        isAdmissionOpen,
        setAdmissionOpen,
        isLoginModalOpen,
        setLoginModalOpen,
        colleges,
      }}
    >
      {children}
    </ApplicationContext.Provider>
  );
}

/**
 * Adapts an array of backend application objects into the frontend Application shape.
 *
 * FIX: accepts `runtimeColleges` instead of closing over the module-level static import —
 * this ensures API-fetched colleges (apiColleges) are used when available.
 */
function adaptBackendApplications(backendApps: any[], runtimeColleges: College[]): Application | null {
  if (!backendApps || backendApps.length === 0) return null;

  let cartColleges: any[] = [];
  if (typeof window !== "undefined") {
    try {
      cartColleges = JSON.parse(localStorage.getItem("college_data") || "[]");
    } catch { }
  }

  const mappedColleges = backendApps
    .map((app) => {
      const coll = app.collegeId;
      if (!coll) return null;

      return mapBackendCollege(coll);
    })
    .filter(Boolean) as College[];

  const firstApp = backendApps[0];
  const totalAmount = backendApps.reduce((sum, app) => sum + (app.applicationFee || 500), 0) + 99;

  return {
    id: firstApp._id,
    userId: firstApp.studentId,
    colleges: mappedColleges,
    selectedCourse: firstApp.course,
    status: firstApp.status,
    documents: firstApp.documents || [],
    paymentStatus: firstApp.paymentStatus,
    amount: totalAmount,
    applicationFee: totalAmount - 99,
    serviceFee: 99,
    createdAt: firstApp.createdAt,
    updatedAt: firstApp.updatedAt,
  };
}

export function useApplication() {
  const context = useContext(ApplicationContext);
  if (context === undefined) {
    throw new Error("useApplication must be used within an ApplicationProvider");
  }
  return context;
}
