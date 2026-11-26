"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useApplication } from "@/context/ApplicationContext";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";
import { College } from "@/types";
import { useQuery } from "@tanstack/react-query";
import { applyService } from "@/services/apply.service";
import {
  User, Mail, Phone, MapPin, GraduationCap,
  CheckCircle, ArrowLeft, ArrowRight, FileText, CreditCard, ExternalLink
} from "lucide-react";

function mapCollegeType(backendType?: string): "Public" | "Private" {
  if (!backendType) return "Private";
  const t = backendType.toLowerCase();
  if (t === "public" || t === "government") return "Public";
  return "Private";
}

export default function ApplicationSummaryPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { backendDraftId, getOrCreateBackendDraft } = useApplication();
  const [draftId, setDraftId] = useState<string | null>(backendDraftId);
  const [selectedColleges, setSelectedColleges] = useState<College[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = localStorage.getItem("college_data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedColleges(parsed);
        }
      } catch (e) {
        console.error("Failed to parse college_data in summary:", e);
      }
    }
  }, []);

  useEffect(() => {
    if (!draftId) {
      getOrCreateBackendDraft()
        .then((id) => setDraftId(id))
        .catch((err) => console.error("Error creating/getting backend draft:", err));
    }
  }, [draftId, getOrCreateBackendDraft]);

  const { data: summaryData, isLoading } = useQuery({
    queryKey: ["draftSummary", draftId],
    queryFn: () => applyService.getDraftSummary(draftId!),
    enabled: !!draftId,
  });

  const handleProceedToDocuments = () => {
    router.push("/application/documents");
  };

  const handleBack = () => {
    router.push("/application/checkout");
  };

  // Map backend draft summary to frontend College schema if loaded
  const dbDraft = summaryData?.draft;
  const dbUser = summaryData?.user || user;
  const profileAddress = summaryData?.studentProfile?.address;

  const addressString = profileAddress
    ? [profileAddress.street, profileAddress.city, profileAddress.state, profileAddress.pincode].filter(Boolean).join(", ")
    : (user?.address || "");

  const displayColleges = dbDraft?.items && dbDraft.items.length > 0
    ? dbDraft.items.map((item: any, idx: number) => {
      const dbColl = item.collegeId;
      if (!dbColl) return null;

      if (typeof dbColl === "string") {
        const matched = selectedColleges.find((c) => (c as any).dbId === dbColl || (c as any)._id === dbColl);
        if (matched) return matched;
        const hex = dbColl.replace(/[^0-9a-fA-F]/g, "").slice(-8);
        return {
          id: hex ? parseInt(hex, 16) : idx + 1,
          slug: "",
          name: "College",
          description: "",
          shortDescription: "",
          image: "/placeholder.jpg",
          bannerImage: "",
          logo: "",
          city: "",
          state: "",
          tuitionFee: { domestic: "₹1,00,000/year", international: "₹2,00,000/year" },
          type: "Private" as const
        };
      }

      const hex = (dbColl._id ?? "").replace(/[^0-9a-fA-F]/g, "").slice(-8);
      const stableId = hex ? parseInt(hex, 16) : idx + 1;

      return {
        id: stableId,
        slug: dbColl.slug || "",
        name: dbColl.name || "College",
        description: dbColl.description || "",
        shortDescription: dbColl.shortDescription || dbColl.description?.slice(0, 100) || "",
        image: (dbColl.bannerImage && typeof dbColl.bannerImage === "string" && dbColl.bannerImage.trim() !== "") ? dbColl.bannerImage : (dbColl.logo && typeof dbColl.logo === "string" && dbColl.logo.trim() !== "") ? dbColl.logo : "/placeholder.jpg",
        bannerImage: dbColl.bannerImage || "",
        logo: dbColl.logo || "",
        city: dbColl.location?.city || dbColl.city || "",
        state: dbColl.location?.state || dbColl.state || "",
        tuitionFee: {
          domestic: dbColl.avgFeePerYear ? `₹${dbColl.avgFeePerYear.toLocaleString()}/year` : "₹1,00,000/year",
          international: "₹2,00,000/year"
        },
        type: mapCollegeType(dbColl.type)
      };
    }).filter(Boolean) as College[]
    : selectedColleges;

  const finalColleges = displayColleges.length > 0 ? displayColleges : selectedColleges;

  const applicationFee = finalColleges.length * 500;
  const serviceFee = 99;
  const total = applicationFee + serviceFee;

  return (
    <div className="min-h-screen bg-secondary px-4 py-8">
      <div className="container mx-auto px-6 sm:px-6 lg:px-8 max-w-container">
        <button
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to College Selection
        </button>

        <h1 className="mb-2 text-2xl font-bold text-foreground">Application Summary</h1>
        <p className="mb-8 text-muted-foreground">Review your application details before proceeding</p>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-2xl border border-border bg-background p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <GraduationCap className="h-5 w-5 text-primary" />
                Selected Colleges ({finalColleges.length})
              </h2>
              <div className="space-y-4">
                {finalColleges.map((college) => (
                  <div
                    key={college.id}
                    className="flex items-center gap-4 rounded-xl border border-border p-4"
                  >
                    <div className="relative h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={college.image}
                        alt={college.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground">{college.name}</h3>
                      <p className="text-sm text-muted-foreground">{college.city}, {college.state}</p>
                      <p className="text-sm font-medium text-primary">{college.tuitionFee.domestic}/year</p>
                    </div>
                    <Badge className="bg-green-100 text-green-700">{college.type}</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background p-6">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <User className="h-5 w-5 text-primary" />
                Applicant Details
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                    <User className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Full Name</p>
                    <p className="font-medium text-foreground">{dbUser?.name || "Not provided"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                    <Mail className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Email</p>
                    <p className="font-medium text-foreground">{dbUser?.email || "Not provided"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                    <Phone className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Phone</p>
                    <p className="font-medium text-foreground">{dbUser?.phone || dbUser?.guardianPhone || "Not provided"}</p>
                  </div>
                </div>
                {addressString && (
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                      <MapPin className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Address</p>
                      <p className="font-medium text-foreground">{addressString}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-background p-6 sticky top-24">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <CreditCard className="h-5 w-5 text-primary" />
                Fee Breakdown
              </h2>
              <div className="space-y-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Application Fee ({finalColleges.length} colleges × ₹500)</span>
                  <span>₹{applicationFee}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Service Fee</span>
                  <span>₹{serviceFee}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold text-foreground">
                    <span>Total Amount</span>
                    <span className="text-primary">₹{total}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={handleProceedToDocuments}
                >
                  Proceed to Documents <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Secure payment via Razorpay
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-primary-100 bg-primary-50 p-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-primary">Need Help?</p>
                  <p className="text-sm text-primary">
                    Our counselors are available to assist you with the application process.
                  </p>
                  <button className="mt-2 text-sm font-medium text-primary hover:underline">
                    Contact Support
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


