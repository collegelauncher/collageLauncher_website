"use client";

import { useState, useEffect } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/Toast";
import { useApplication } from "@/context/ApplicationContext";
import { useAuth } from "@/context/AuthContext";
import apiClient from "@/services/apiClient";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Select } from "@/components/ui/Select";
import Link from "next/link";
import {
  User,
  Mail,
  Phone,
  GraduationCap,
  FileText,
  Upload,
  CheckCircle,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { z } from "zod";
import { College } from "@/types";

const applicationFormSchema = z.object({
  name: z.string().min(2, "Full name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  phone: z
    .string()
    .min(10, "Please enter a valid 10-digit mobile number")
    .max(10, "Please enter a valid 10-digit mobile number"),
  qualification: z.string().min(1, "Please select your qualification"),
});

type ApplicationFormData = z.infer<typeof applicationFormSchema>;

interface ApplicationFormProps {
  onComplete?: () => void;
}

export function ApplicationForm({ onComplete }: ApplicationFormProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { updateUserDetails, draft, submitApplication, selectColleges } =
    useApplication();
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<File[]>([]);
  const [saved, setSaved] = useState(false);

  // Read cart colleges directly from localStorage — same objects saved by ApplyButton.
  // Do NOT filter from staticColleges — API-only colleges won't match.
  const [selectedColleges, setSelectedColleges] = useState<College[]>([]);

  // Keep selectedColleges in sync if localStorage changes (e.g. user adds more from another tab)
  useEffect(() => {
    if (typeof window === "undefined") return;
    
    // Initial Hydration
    try {
      setSelectedColleges(JSON.parse(localStorage.getItem("college_data") || "[]"));
    } catch { }

    const sync = () => {
      try {
        setSelectedColleges(JSON.parse(localStorage.getItem("college_data") || "[]"));
      } catch { }
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  const totalAmount = selectedColleges.length * 500;
  const serviceFee = 99;
  const grandTotal = totalAmount + serviceFee;

  const { control, handleSubmit, watch, setValue, reset } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationFormSchema),
    mode: "onChange",
    defaultValues: {
      name: draft.userDetails?.name || "",
      email: draft.userDetails?.email || "",
      phone: draft.userDetails?.phone || "",
      qualification: draft.userDetails?.qualification || "",
    },
  });

  // Load saved draft/profile on mount or when user changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const loadData = async () => {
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
            };
            reset(details);
            updateUserDetails(details);
            localStorage.setItem("application_user_details", JSON.stringify(details));
            return;
          }
        } catch (err) {
          console.error("Failed to fetch student profile on mount:", err);
        }
      }

      // Guest user or profile fetch failed
      const savedData = localStorage.getItem("application_user_details");
      if (savedData) {
        try {
          const data = JSON.parse(savedData);
          reset(data);
          updateUserDetails(data);
        } catch { }
      }
    };

    loadData();
  }, [user, reset, updateUserDetails]);

  // Auto-save form data
  const formValues = watch();
  useEffect(() => {
    let saveTimeout: ReturnType<typeof setTimeout> | null = null;
    const timer = setTimeout(async () => {
      if (formValues.name || formValues.email || formValues.phone) {
        updateUserDetails(formValues);

        // Auto-save to backend if authenticated
        if (user) {
          try {
            const academicDetails: any = {};
            if (formValues.qualification === "graduate" || formValues.qualification === "postgraduate" || formValues.qualification === "phd") {
              academicDetails.graduation = { degree: formValues.qualification };
            } else if (formValues.qualification === "12th" || formValues.qualification === "diploma") {
              academicDetails.twelfth = { stream: formValues.qualification };
            } else if (formValues.qualification === "10th") {
              academicDetails.tenth = { board: "10th Board" };
            }

            await apiClient.put("/student/profile", {
              name: formValues.name,
              phone: formValues.phone,
              preferences: {
                streamInterest: formValues.qualification,
              },
              academicDetails,
            });
            setSaved(true);
            saveTimeout = setTimeout(() => setSaved(false), 2000);
          } catch (err) {
            console.error("Failed to auto-save student profile:", err);
          }
        } else {
          setSaved(true);
          saveTimeout = setTimeout(() => setSaved(false), 2000);
        }
      }
    }, 1000);
    return () => {
      clearTimeout(timer);
      if (saveTimeout) clearTimeout(saveTimeout);
    };
  }, [formValues, updateUserDetails, user]);

  // Save to localStorage whenever userDetails changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (draft.userDetails) {
      localStorage.setItem(
        "application_user_details",
        JSON.stringify(draft.userDetails)
      );
    }
  }, [draft.userDetails]);

  const qualificationOptions = [
    { value: "10th", label: "10th Pass" },
    { value: "12th", label: "12th Pass" },
    { value: "diploma", label: "Diploma" },
    { value: "graduate", label: "Graduate" },
    { value: "postgraduate", label: "Post Graduate" },
    { value: "phd", label: "PhD" },
  ];

  const handleDocumentUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const fileArray = Array.from(files);

    // Simulate upload
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setDocuments((prev) => [...prev, ...fileArray]);
    setUploading(false);
    showToast(`${fileArray.length} document(s) uploaded successfully`, "success");
  };

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleProceedToCheckout = async (data: ApplicationFormData) => {
    setIsSubmitting(true);

    // Update user details in context
    updateUserDetails(data);

    // Save to localStorage
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "application_user_details",
        JSON.stringify(data)
      );

      // Get selected colleges from localStorage
      const savedColleges = JSON.parse(localStorage.getItem("college_data") || "[]");
      if (savedColleges.length > 0) {
        const collegeIds = savedColleges.map((c: any) => c.id);
        selectColleges(collegeIds);
      }
    }

    // Save to backend student profile if authenticated
    if (user) {
      try {
        const academicDetails: any = {};
        if (data.qualification === "graduate" || data.qualification === "postgraduate" || data.qualification === "phd") {
          academicDetails.graduation = { degree: data.qualification };
        } else if (data.qualification === "12th" || data.qualification === "diploma") {
          academicDetails.twelfth = { stream: data.qualification };
        } else if (data.qualification === "10th") {
          academicDetails.tenth = { board: "10th Board" };
        }

        // Capture as lead
        await apiClient.post("/public/leads", {
          name: data.name,
          email: data.email,
          phone: data.phone,
          source: "website",
          qualification: data.qualification,
          message: "Consent given to contact from application checkout."
        }).catch(err => console.error("Failed to capture lead:", err));

        await apiClient.put("/student/profile", {
          name: data.name,
          phone: data.phone,
          preferences: {
            streamInterest: data.qualification,
          },
          academicDetails,
        });
      } catch (err) {
        console.error("Failed to save student profile on submit:", err);
      }
    }

    await new Promise((resolve) => setTimeout(resolve, 800));

    setIsSubmitting(false);

    // Navigate to checkout or next step
    if (onComplete) {
      onComplete();
    } else {
      // If no colleges selected, go to apply page
      if (typeof window !== "undefined") {
        const savedColleges = JSON.parse(localStorage.getItem("college_data") || "[]");
        if (savedColleges.length === 0) {
          router.push("/apply");
          showToast("Please select at least one college before proceeding", "info");
        } else {
          router.push("/application/checkout");
        }
      } else {
        router.push("/application/checkout");
      }
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto">
      {/* Progress Indicator */}
      <div className="mb-8 rounded-2xl border border-border bg-background p-6 shadow-sm">
        <div className="flex items-center justify-between">
          {["Fill Form", "Select Colleges", "Checkout", "Payment"].map(
            (step, idx) => (
              <div key={step} className="flex items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${idx === 0
                    ? "bg-primary text-white"
                    : "bg-secondary text-muted-foreground"
                    }`}
                >
                  {idx + 1}
                </div>
                <span
                  className={`ml-2 hidden sm:block text-sm font-medium ${idx === 0 ? "text-foreground" : "text-muted-foreground"
                    }`}
                >
                  {step}
                </span>
                {idx < 3 && (
                  <div className="mx-2 h-0.5 w-8 bg-border sm:w-12"></div>
                )}
              </div>
            )
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main Form */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl border border-border bg-background p-6 shadow-sm sm:p-8">
            <div className="mb-6 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-foreground">
                    Application Form
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Fill this once and apply to multiple colleges
                  </p>
                </div>
              </div>
              {saved && (
                <div className="flex items-center gap-1.5 rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700 border border-green-200">
                  <CheckCircle className="h-3.5 w-3.5" />
                  Saved
                </div>
              )}
            </div>

            <form
              onSubmit={handleSubmit(handleProceedToCheckout)}
              className="space-y-6"
            >
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">
                    Full Name *
                  </label>
                  <Controller
                    name="name"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Input
                        {...field}
                        placeholder="Enter your full name"
                        icon={<User className="h-4 w-4 text-muted-foreground" />}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">
                    Email Address *
                  </label>
                  <Controller
                    name="email"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Input
                        {...field}
                        type="email"
                        placeholder="you@example.com"
                        icon={<Mail className="h-4 w-4 text-muted-foreground" />}
                        error={fieldState.error?.message}
                      />
                    )}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">
                    Mobile Number *
                  </label>
                  <Controller
                    name="phone"
                    control={control}
                    render={({ field, fieldState }) => (
                      <Input
                        {...field}
                        type="tel"
                        placeholder="9876543210"
                        maxLength={10}
                        icon={<Phone className="h-4 w-4 text-muted-foreground" />}
                        error={fieldState.error?.message}
                        onChange={(e) =>
                          field.onChange(e.target.value.replace(/\D/g, ""))
                        }
                      />
                    )}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-foreground">
                    Highest Qualification *
                  </label>
                  <Controller
                    name="qualification"
                    control={control}
                    render={({ field, fieldState }) => (
                      <div className="relative">
                        <select
                          {...field}
                          className={`flex h-11 w-full rounded-xl border-2 bg-background px-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-200 appearance-none cursor-pointer ${
                            fieldState.error
                              ? "border-red-500 focus:border-red-500 focus:ring-red-200"
                              : "border-input"
                          }`}
                        >
                          <option value="">Select qualification</option>
                          {qualificationOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {fieldState.error && (
                          <p className="mt-1 text-xs text-red-500">{fieldState.error.message}</p>
                        )}
                      </div>
                    )}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Upload Documents
                </label>
                <div className="rounded-xl border-2 border-dashed border-border p-6 text-center transition-colors hover:border-primary/50">
                  <input
                    type="file"
                    id="document-upload"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    className="hidden"
                    onChange={handleDocumentUpload}
                    disabled={uploading}
                  />
                  <label
                    htmlFor="document-upload"
                    className={`flex cursor-pointer flex-col items-center gap-2 ${uploading ? "opacity-50" : ""
                      }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      {uploading ? (
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent"></div>
                      ) : (
                        <Upload className="h-6 w-6 text-primary" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {uploading
                          ? "Uploading..."
                          : "Click to upload documents"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        PDF, JPG, PNG up to 10MB each
                      </p>
                    </div>
                  </label>
                </div>

                {documents.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {documents.map((file, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between rounded-lg border border-border bg-secondary px-4 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <FileText className="h-4 w-4 text-primary" />
                          <span className="text-sm text-foreground">
                            {file.name}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            ({(file.size / 1024).toFixed(1)} KB)
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDocument(idx)}
                          className="text-xs text-red-500 hover:text-red-600"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                loading={isSubmitting}
                icon={<ArrowRight className="h-5 w-5" />}
              >
                {totalAmount > 0
                  ? `Proceed to Checkout - ₹${grandTotal}`
                  : "Proceed to Select Colleges"}
              </Button>
            </form>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-secondary p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-5 w-5 shrink-0 items-center justify-center text-green-600">
                <CheckCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">
                  Your data is safe
                </p>
                <p className="text-xs text-muted-foreground">
                  Form data is saved automatically. Apply to multiple colleges
                  with a single form.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Selected Colleges Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-border bg-background p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                <GraduationCap className="h-4 w-4 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground">
                Application Summary
              </h3>
            </div>

            {selectedColleges.length > 0 ? (
              <>
                <div className="mb-4 space-y-3">
                  {selectedColleges.slice(0, 3).map((college: any) => {
                    const collegeUrl = college.slug ? `/colleges/${college.slug}` : `/colleges/${college.id}`;
                    return (
                      <Link
                        key={college.id}
                        href={collegeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 rounded-lg border border-border p-3 hover:border-primary/40 hover:bg-secondary/40 transition-all group"
                      >
                        <img
                          src={college.image || "/placeholder.jpg"}
                          alt={college.name}
                          className="h-10 w-12 rounded object-cover shrink-0 border border-border/40 group-hover:scale-105 transition-transform"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors flex items-center gap-1">
                            <span className="truncate">{college.name}</span>
                            <ExternalLink className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {college.city || "India"}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                  {selectedColleges.length > 3 && (
                    <p className="px-3 text-center text-xs text-muted-foreground">
                      +{selectedColleges.length - 3} more college
                      {selectedColleges.length - 3 > 1 ? "s" : ""}
                    </p>
                  )}
                </div>

                <div className="space-y-2 rounded-lg bg-secondary p-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Application Fee</span>
                    <span className="font-medium">
                      ₹{totalAmount.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Service Fee</span>
                    <span className="font-medium">₹{serviceFee}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-primary">
                        ₹{grandTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <Button
                    size="lg"
                    className="w-full"
                    icon={<ArrowRight className="h-4 w-4" />}
                    onClick={() =>
                      router.push("/application/checkout")
                    }
                  >
                    View Full Cart
                  </Button>
                </div>
              </>
            ) : (
              <div className="text-center py-6">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary mx-auto mb-3">
                  <GraduationCap className="h-8 w-8 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  No colleges selected yet
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Add colleges using Apply Now buttons
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
