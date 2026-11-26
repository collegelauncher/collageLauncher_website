"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApplication } from "@/context/ApplicationContext";
import { useAuth } from "@/context/AuthContext";
import { Application } from "@/types";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";
import { 
  CheckCircle, GraduationCap, FileText, CreditCard, 
  Calendar, MessageCircle, Home, Download, Share2 
} from "lucide-react";

export default function ApplicationSuccessPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { currentApplication, loadExistingApplication } = useApplication();
  const [application, setApplication] = useState<Application | null>(null);

  useEffect(() => {
    const app = loadExistingApplication();
    if (app) {
      setApplication(app);
    } else if (currentApplication) {
      setApplication(currentApplication);
    }
  }, []);

  if (!application) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-secondary">
        <div className="text-center">
          <p className="text-muted-foreground">No application found</p>
          <Button className="mt-4" onClick={() => router.push("/apply")}>
            Start New Application
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
            <CheckCircle className="h-10 w-10 text-green-600" />
          </div>
          <h1 className="mb-2 text-3xl font-bold text-white">Application Submitted!</h1>
          <p className="text-white/70">Your application has been successfully submitted</p>
        </div>

        <div className="mb-6 rounded-2xl border border-white/10 bg-background/5 backdrop-blur-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Application ID</p>
              <p className="text-2xl font-bold text-white">{application.id}</p>
            </div>
            <Badge className="bg-yellow-100/20 text-yellow-300 border border-yellow-500/30">
              Pending Review
            </Badge>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-background/5 backdrop-blur-sm p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
              <GraduationCap className="h-5 w-5 text-primary" />
              Applied Colleges
            </h2>
            <div className="space-y-3">
              {(application.colleges || []).map((college, idx) => (
                <div 
                  key={college?.id ?? (college as any)?._id ?? idx}
                  className="flex items-center gap-3 rounded-xl bg-background/5 p-3"
                >
                  <div className="relative h-12 w-16 flex-shrink-0 overflow-hidden rounded-lg border border-white/10">
                    <img
                      src={college?.image || college?.bannerImage || college?.logo || "/placeholder.jpg"}
                      alt={college?.name || "College"}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/placeholder.jpg";
                      }}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">{college?.name || "College"}</p>
                    <p className="text-sm text-white/70">
                      {[college?.city, college?.state].filter(Boolean).join(", ") || (college as any)?.location || "India"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-background/5 backdrop-blur-sm p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
              <CreditCard className="h-5 w-5 text-primary" />
              Payment Details
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Application Fee</span>
                <span className="text-white">₹{application.applicationFee}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service Fee</span>
                <span className="text-white">₹{application.serviceFee}</span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-3">
                <span className="text-muted-foreground">Total Paid</span>
                <span className="text-lg font-bold text-green-400">₹{application.amount}</span>
              </div>
              {application.paymentId && (
                <p className="text-xs text-muted-foreground">Payment ID: {application.paymentId}</p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-primary-500/30 bg-primary-500/10 p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary-500/20">
              <MessageCircle className="h-5 w-5 text-primary-400" />
            </div>
            <div>
              <h3 className="font-semibold text-white">Message from Counselor</h3>
              <p className="mt-2 text-white/70">
                Thank you for applying through EduPortal! Our counselors will review your application 
                and contact you within 24-48 hours. You can track your application status below. 
                If you have any questions, feel free to reach out to us.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-4">
          <Button 
            onClick={() => {
              window.location.href = "https://peru-lapwing-652741.hostingersite.com/";
            }}
            className="flex-1"
          >
            <FileText className="h-4 w-4" /> Track Application
          </Button>
          <Button variant="outline" className="flex-1" onClick={() => window.print()}>
            <Download className="h-4 w-4" /> Download Receipt
          </Button>
        </div>

        <div className="mt-8 text-center">
          <p className="text-muted-foreground">Want to apply to more colleges?</p>
          <button 
            className="mt-2 text-primary hover:underline"
            onClick={() => router.push("/apply")}
          >
            Apply to More Colleges
          </button>
        </div>
      </div>
    </div>
  );
}
