"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useMemo, useRef } from "react";
import { useToast } from "@/components/ui/Toast";
import { useApplication } from "@/context/ApplicationContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { ArrowLeft, CheckCircle, Trash2, Plus, Search, GraduationCap, ExternalLink } from "lucide-react";
import { College } from "@/types";

interface CollegeCartItemProps {
  college: College;
  isSelected: boolean;
  onToggle: (college: College) => void;
  onRemove: (collegeId: any) => void;
}

function CollegeCartItem({ college, isSelected, onToggle, onRemove }: CollegeCartItemProps) {
  if (!college) return null;

  const collegeId = college.id ?? (college as any)._id ?? 1;
  const collegeName = college.name || "College";
  const collegeUrl = college.slug ? `/colleges/${college.slug}` : `/colleges/${collegeId}`;
  const [imgSrc, setImgSrc] = useState(college.image || college.bannerImage || college.logo || "/placeholder.jpg");
  
  const locationText = [college.city, college.state].filter(Boolean).join(", ") || 
    (typeof (college as any).location === "string" ? (college as any).location : "") || 
    "India";

  const collegeType = college.type || "Private";
  const rankingText = !college.ranking || college.ranking >= 999 || college.ranking === 100
    ? "Unranked"
    : `Ranked #${college.ranking} NIRF`;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-xl border border-border bg-background p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-primary/30">
      <Link
        href={collegeUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-4 flex-1 min-w-0 group cursor-pointer"
      >
        <img
          src={imgSrc}
          alt={collegeName}
          onError={() => setImgSrc("/placeholder.jpg")}
          className="h-16 w-20 rounded-lg object-cover shrink-0 border border-border/60 group-hover:scale-105 transition-transform duration-200"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-foreground line-clamp-1 group-hover:text-primary transition-colors flex items-center gap-1.5">
              <span>{collegeName}</span>
              <ExternalLink className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
            </h4>
            <Badge
              variant={collegeType === "Public" ? "secondary" : "default"}
              className={collegeType !== "Public" ? "bg-background text-foreground border border-border shrink-0 text-[11px]" : "shrink-0 text-[11px]"}
            >
              {collegeType}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">{locationText}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{rankingText}</p>
        </div>
      </Link>
      <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
        <span className="text-sm font-bold text-primary">₹500</span>
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggle(college);
            }}
            className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-all ${
              isSelected
                ? "border-primary bg-primary text-white shadow-sm"
                : "border-border hover:border-primary hover:bg-primary/5 text-muted-foreground"
            }`}
            aria-label={isSelected ? "Deselect college" : "Select college"}
            title={isSelected ? "Deselect" : "Select"}
          >
            <CheckCircle className={`h-4 w-4 ${isSelected ? "block" : "hidden"}`} />
            <Plus className={`h-4 w-4 ${isSelected ? "hidden" : "block"}`} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemove(collegeId);
            }}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground hover:border-red-200 hover:bg-red-50 hover:text-red-500 transition-colors"
            aria-label="Remove college from cart"
            title="Remove from cart"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { draft, selectColleges, setAdmissionOpen, setLoginModalOpen, colleges } = useApplication();
  const { user } = useAuth();
  const { showToast } = useToast();
  const [cartColleges, setCartColleges] = useState<College[]>([]);
  const [selectedCollegeIds, setSelectedCollegeIds] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const initializedRef = useRef(false);

  // Load cart safely from localStorage on mount
  useEffect(() => {
    if (typeof window === "undefined" || initializedRef.current) return;
    initializedRef.current = true;

    const saved = localStorage.getItem("college_data");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const validColleges: College[] = parsed.filter(Boolean).map((c: any, index: number) => ({
            ...c,
            id: c.id ?? (c._id ? parseInt((c._id.replace(/[^0-9a-fA-F]/g, "").slice(-8)), 16) : index + 1),
            name: c.name || "College",
            city: c.city || c.location?.city || (typeof c.location === "string" ? c.location : "") || "",
            state: c.state || c.location?.state || "",
            image: (c.bannerImage && typeof c.bannerImage === "string" && c.bannerImage.trim() !== "") ? c.bannerImage : (c.logo && typeof c.logo === "string" && c.logo.trim() !== "") ? c.logo : c.image || "/placeholder.jpg",
            type: c.type || "Private",
          }));

          setCartColleges(validColleges);
          const ids = validColleges.map((c) => c.id);
          setSelectedCollegeIds(ids);
          selectColleges(ids);
        }
      } catch {
        // Ignore parse errors
      }
    }
  }, [selectColleges]);

  // Handle URL query parameters to pre-populate cart from collegeId or collegeSlug
  useEffect(() => {
    if (typeof window === "undefined" || !colleges || colleges.length === 0) return;

    const params = new URLSearchParams(window.location.search);
    const qSlug = params.get("collegeSlug") || params.get("slug");
    const qId = params.get("collegeId");

    if (qSlug || qId) {
      const match = colleges.find(
        (c) => c.slug === qSlug || (c as any).dbId === qId
      );

      if (match) {
        const saved = localStorage.getItem("college_data");
        let currentCart: College[] = [];
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (Array.isArray(parsed)) currentCart = parsed;
          } catch {
            currentCart = [];
          }
        }

        const alreadyInCart = currentCart.some((c) => c.id === match.id);
        const updatedCart = alreadyInCart ? currentCart : [...currentCart, match];

        localStorage.setItem("college_data", JSON.stringify(updatedCart));
        setCartColleges(updatedCart);

        const ids = updatedCart.map((c) => c.id);
        setSelectedCollegeIds(ids);
        selectColleges(ids);

        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, document.title, cleanUrl);

        showToast(`Added ${match.name} to application`, "success");
      }
    }
  }, [colleges, selectColleges, showToast]);

  const filteredColleges = useMemo(() => {
    if (!Array.isArray(cartColleges)) return [];
    if (!searchQuery) return cartColleges;
    const q = searchQuery.toLowerCase();
    return cartColleges.filter((c) => {
      if (!c) return false;
      const name = (c.name || "").toLowerCase();
      const city = (c.city || (typeof (c as any).location === "string" ? (c as any).location : "") || "").toLowerCase();
      const state = (c.state || "").toLowerCase();
      return name.includes(q) || city.includes(q) || state.includes(q);
    });
  }, [searchQuery, cartColleges]);

  const selectedColleges = useMemo(() => {
    if (!Array.isArray(cartColleges)) return [];
    return cartColleges.filter((c) => c && selectedCollegeIds.includes(c.id ?? (c as any)._id));
  }, [selectedCollegeIds, cartColleges]);

  const handleToggleCollege = (college: College) => {
    if (!college) return;
    const cid = college.id ?? (college as any)._id;
    const newIds = selectedCollegeIds.includes(cid)
      ? selectedCollegeIds.filter((id) => id !== cid)
      : [...selectedCollegeIds, cid];
    handleUpdateSelection(newIds);
  };

  const handleRemoveCollege = (collegeId: any) => {
    const newIds = selectedCollegeIds.filter((id) => id !== collegeId);
    handleUpdateSelection(newIds);
  };

  const handleUpdateSelection = (newIds: any[]) => {
    const updatedCart = (cartColleges || []).filter((c) => c && newIds.includes(c.id ?? (c as any)._id));
    setSelectedCollegeIds(newIds);
    setCartColleges(updatedCart);
    selectColleges(newIds as number[]);
    if (typeof window !== "undefined") {
      localStorage.setItem("college_data", JSON.stringify(updatedCart));
    }
  };

  const handleAddAllColleges = () => {
    const newIds = (cartColleges || []).map((c) => c.id ?? (c as any)._id);
    handleUpdateSelection(newIds);
    showToast(`Added all ${cartColleges.length} colleges to cart`, "success");
  };

  const unselectedColleges = useMemo(() => {
    if (!Array.isArray(filteredColleges)) return [];
    return filteredColleges.filter(
      (c) => c && !selectedCollegeIds.includes(c.id ?? (c as any)._id)
    );
  }, [filteredColleges, selectedCollegeIds]);

  const handleProceedToPayment = () => {
    if (selectedCollegeIds.length === 0) {
      showToast("Please select at least one college", "error");
      return;
    }

    if (selectedCollegeIds.length > 10) {
      showToast("You can apply to a maximum of 10 colleges at a time.", "error");
      return;
    }

    if (!user) {
      showToast("Please login to proceed", "error");
      setLoginModalOpen(true);
      return;
    }

    const studentName = draft.userDetails?.name || user?.name || "";
    const studentEmail = draft.userDetails?.email || user?.email || "";
    const studentPhone = draft.userDetails?.phone || (user as any)?.phone || "";

    if (!studentName || !studentEmail || !studentPhone) {
      showToast("Please complete your Admission Form details first.", "error");
      setAdmissionOpen(true);
      return;
    }

    setIsSubmitting(true);
    router.push("/application/summary");
  };

  const applicationFee = selectedCollegeIds.length * 500;
  const serviceFee = 99;
  const total = applicationFee + serviceFee;

  return (
    <div className="min-h-screen bg-secondary">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8">
        <button
          onClick={() => router.back()}
          className="mb-6 flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>

        <div className="mb-8">
          <h1 className="mb-2 text-3xl font-bold text-foreground">
            Application Cart
          </h1>
          <p className="text-muted-foreground">
            Review and manage your selected colleges. Payment is made once for all
            selected colleges.
          </p>
        </div>

        <div className="mb-6 rounded-lg border border-border bg-background p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search colleges..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                className="w-full sm:w-auto h-10"
                onClick={handleProceedToPayment}
                disabled={selectedCollegeIds.length === 0 || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Proceed to Payment
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                className="w-full sm:w-auto h-10"
                onClick={handleAddAllColleges}
              >
                <Plus className="h-4 w-4 mr-2" />
                Add All ({(cartColleges || []).length})
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            {selectedColleges.length > 0 ? (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-foreground">
                    Selected Colleges ({selectedCollegeIds.length})
                  </h2>
                  <Badge variant="secondary">
                    {selectedCollegeIds.length} × ₹500
                  </Badge>
                </div>

                <div className="space-y-3">
                  {selectedColleges.map((college) => (
                    <CollegeCartItem
                      key={college.id ?? (college as any)._id}
                      college={college}
                      isSelected={true}
                      onToggle={handleToggleCollege}
                      onRemove={handleRemoveCollege}
                    />
                  ))}
                </div>

                {unselectedColleges.length > 0 && (
                  <div className="mt-6">
                    <h3 className="mb-3 text-sm font-semibold text-muted-foreground">
                      Add More Colleges
                    </h3>
                    <div className="max-h-96 space-y-2 overflow-y-auto">
                      {unselectedColleges.map((college) => (
                        <CollegeCartItem
                          key={college.id ?? (college as any)._id}
                          college={college}
                          isSelected={false}
                          onToggle={handleToggleCollege}
                          onRemove={handleRemoveCollege}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-lg border border-border bg-background p-8 text-center shadow-sm">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
                  <GraduationCap className="h-8 w-8 text-muted-foreground" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  Your cart is empty
                </h3>
                <p className="mt-1 text-muted-foreground">
                  Add colleges using the Apply Now buttons or use the search
                  above to find colleges.
                </p>
                <Button
                  className="mt-4 h-10"
                  onClick={() => router.push("/colleges")}
                >
                  <Search className="h-4 w-4 mr-2" />
                  Browse Colleges
                </Button>
              </div>
            )}
          </div>

          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-lg border border-border bg-background p-6 shadow-sm">
              <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-foreground">
                <GraduationCap className="h-5 w-5 text-primary" />
                Fee Summary
              </h2>

              <div className="space-y-4 rounded-lg bg-secondary p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">
                    Application Fee ({selectedCollegeIds.length} × ₹500)
                  </span>
                  <span className="font-medium">₹{applicationFee}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Service Fee</span>
                  <span className="font-medium">₹{serviceFee}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between">
                    <span className="text-foreground font-semibold">Total Amount</span>
                    <span className="text-xl font-bold text-foreground">₹{total}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Button
                  className="w-full h-10"
                  onClick={handleProceedToPayment}
                  disabled={selectedCollegeIds.length === 0 || isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Proceed to Payment
                    </>
                  )}
                </Button>

                <div className="rounded-lg bg-primary-50 p-4">
                  <p className="text-xs text-primary">
                    <strong>Single Payment:</strong> Pay once for all selected
                    colleges. Save time and effort with our streamlined process!
                  </p>
                </div>
              </div>

              {user && (
                <div className="mt-4 rounded-lg bg-green-50 p-3">
                  <p className="text-xs text-green-700">
                    <strong>✓</strong> Logged in as {user.name}
                  </p>
                </div>
              )}

              {draft.userDetails?.name && (
                <div className="mt-4 rounded-lg bg-purple-50 p-3">
                  <p className="text-xs text-purple-700">
                    <strong>✓</strong> Application form saved
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
