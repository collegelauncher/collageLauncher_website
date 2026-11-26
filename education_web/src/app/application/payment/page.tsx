"use client";

import { useState, useEffect, useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useApplication } from "@/context/ApplicationContext";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { College } from "@/types";
import { ArrowLeft, CreditCard, ShieldCheck, CheckCircle, Loader2, AlertCircle, ExternalLink } from "lucide-react";
import { applyService } from "@/services/apply.service";
import Link from "next/link";

declare global {
  interface Window {
    Razorpay: {
      new (options: Record<string, unknown>): {
        open: () => void;
        on: (event: string, callback: (response: any) => void) => void;
      };
    };
  }
}

export default function PaymentPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { draft, colleges, submitApplication, getOrCreateBackendDraft } = useApplication();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);
  const razorpayLoaded = useRef(false);

  // Synchronize selected colleges from context draft with fallback to localStorage
  const selectedColleges = useMemo<College[]>(() => {
    if (draft.selectedColleges.length > 0 && colleges.length > 0) {
      const matched = colleges.filter((c) => draft.selectedColleges.includes(c.id));
      if (matched.length > 0) return matched;
    }
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("college_data");
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          return [];
        }
      }
    }
    return [];
  }, [draft.selectedColleges, colleges]);

  const applicationFee = useMemo(() => selectedColleges.length * 500, [selectedColleges.length]);
  const serviceFee = 99;
  const total = applicationFee + serviceFee;

  useEffect(() => {
    if (typeof window !== "undefined" && window.Razorpay) {
      razorpayLoaded.current = true;
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      razorpayLoaded.current = true;
    };
    script.onerror = () => {
      showToast("Payment system could not load. Please check your internet connection.", "error");
    };
    document.body.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };
  }, [showToast]);

  const handlePayment = async () => {
    if (selectedColleges.length === 0) {
      showToast("Please select at least one college before proceeding.", "error");
      router.push("/application/select-colleges");
      return;
    }

    if (!razorpayLoaded.current && typeof window !== "undefined" && !window.Razorpay) {
      showToast("Payment system is loading. Please wait a moment and try again.", "error");
      return;
    }

    setLoading(true);

    try {
      const draftId = await getOrCreateBackendDraft();
      const orderData = await applyService.createPaymentOrder(draftId);

      if (!orderData || !orderData.orderId) {
        throw new Error("Unable to create payment order. Please try again.");
      }

      const options = {
        key: orderData.key,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "College Launcher",
        description: `Application Fee for ${selectedColleges.length} College${selectedColleges.length !== 1 ? 's' : ''}`,
        image: "/logo.png",
        order_id: orderData.orderId,
        handler: async (response: any) => {
          showToast("Payment successful! Submitting applications...", "success");
          try {
            await submitApplication({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              paymentId: orderData.paymentId,
            });
            showToast("Applications submitted successfully!", "success");
            router.push("/application/success");
          } catch (submitErr: any) {
            showToast(submitErr.message || "Failed to submit applications after payment.", "error");
            setLoading(false);
          }
        },
        prefill: {
          name: orderData.prefill?.name || user?.name || "",
          email: orderData.prefill?.email || user?.email || "",
          contact: orderData.prefill?.contact || (user as any)?.phone || "",
        },
        theme: {
          color: "#1c4ecb",
        },
        modal: {
          ondismiss: () => {
            setLoading(false);
            showToast("Payment was cancelled. You can retry whenever you are ready.", "info");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response: any) => {
        setLoading(false);
        const desc = response.error?.description || "Payment failed at gateway. Please try again.";
        showToast(desc, "error");
      });

      razorpay.open();
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || "Payment initiation failed. Try again.", "error");
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/application/documents");
  };

  if (selectedColleges.length === 0) {
    return (
      <div className="min-h-screen bg-secondary px-4 py-16 flex items-center justify-center">
        <div className="mx-auto max-w-md bg-background rounded-2xl border border-border p-8 text-center shadow-sm">
          <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-amber-500" />
          </div>
          <h2 className="text-xl font-bold text-foreground mb-2">No Colleges Selected</h2>
          <p className="text-sm text-muted-foreground mb-6">
            You need to select at least one college to proceed with your application and payment.
          </p>
          <Link href="/application/select-colleges">
            <Button size="lg" className="w-full">Select Colleges</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary px-4 py-8">
      <div className="mx-auto max-w-3xl">
        <button 
          onClick={handleBack}
          className="mb-6 flex items-center gap-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Documents
        </button>

        <h1 className="mb-2 text-2xl font-bold text-foreground">Payment</h1>
        <p className="mb-8 text-muted-foreground">Complete your application payment</p>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-background p-6">
              <h2 className="mb-4 text-lg font-semibold text-foreground">Order Summary</h2>
              
              <div className="mb-4 rounded-xl bg-secondary p-4">
                <p className="font-medium text-foreground mb-3">Selected Colleges ({selectedColleges.length})</p>
                <div className="space-y-2">
                  {selectedColleges.map((college) => (
                    <div key={college.id} className="flex justify-between text-sm items-center">
                      <Link
                        href={college.slug ? `/colleges/${college.slug}` : `/colleges/${college.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-muted-foreground hover:text-primary transition-colors flex items-center gap-1 group truncate max-w-[75%]"
                      >
                        <span className="group-hover:underline truncate">{college.name}</span>
                        <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </Link>
                      <span className="font-medium">₹500</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 border-t pt-4">
                <div className="flex justify-between text-muted-foreground">
                  <span>Application Fee</span>
                  <span>₹{applicationFee}</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>Service Fee</span>
                  <span>₹{serviceFee}</span>
                </div>
                <div className="flex justify-between text-xl font-bold text-foreground">
                  <span>Total Amount</span>
                  <span className="text-primary">₹{total}</span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-background p-6">
              <h2 className="mb-4 text-lg font-semibold text-foreground">Payment Method</h2>
              <div className="space-y-3">
                <div className="flex items-center gap-3 rounded-lg border border-primary bg-primary/5 p-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <CreditCard className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-foreground">Razorpay</p>
                    <p className="text-sm text-muted-foreground">Secure online payment</p>
                  </div>
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                <ShieldCheck className="h-4 w-4 text-green-600" />
                <span>Your payment is secure with 256-bit SSL encryption</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-background p-6">
            <h2 className="mb-4 text-lg font-semibold text-foreground">Pay Now</h2>
            
            <div className="mb-6 rounded-xl bg-primary-50 p-4">
              <p className="text-sm text-primary">
                You are about to pay <span className="font-bold">₹{total}</span> for applying to {selectedColleges.length} college{selectedColleges.length !== 1 ? "s" : ""}.
              </p>
            </div>

            <Button 
              size="lg" 
              className="w-full" 
              onClick={handlePayment}
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  <CreditCard className="h-5 w-5" /> Pay ₹{total}
                </>
              )}
            </Button>

            <p className="mt-4 text-center text-xs text-muted-foreground">
              By proceeding, you agree to our Terms of Service and Privacy Policy
            </p>

            <div className="mt-6 grid grid-cols-3 gap-1.5 sm:gap-2 text-center">
              {[
                { icon: "🔒", label: "Secure" },
                { icon: "⚡", label: "Fast" },
                { icon: "💳", label: "All Cards" },
              ].map((item) => (
                <div key={item.label} className="rounded-lg bg-secondary p-2">
                  <p className="text-xl">{item.icon}</p>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
