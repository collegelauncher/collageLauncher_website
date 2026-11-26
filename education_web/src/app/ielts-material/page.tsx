"use client";

import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/shared/Badge";
import {
  Globe, BookOpen, Headphones, Mic, Video, FileText,
  Clock, Award, Users, CheckCircle, ArrowRight, PlayCircle, Sparkles, X, Calculator
} from "lucide-react";
import Link from "next/link";
import { collegeService } from "@/services/college.service";
import { toast, Toaster } from "sonner";

const IELTS_SECTIONS = [
  {
    title: "Reading Section",
    icon: BookOpen,
    description: "Master academic reading comprehension with proven skimming, scanning techniques, and mock passages.",
    color: "bg-blue-500",
    lightColor: "bg-blue-50 text-blue-600 border-blue-100"
  },
  {
    title: "Writing Section",
    icon: FileText,
    description: "Learn structure and vocabulary for Task 1 (graphs/letters) and Task 2 essays with expert formats.",
    color: "bg-emerald-500",
    lightColor: "bg-emerald-50 text-emerald-600 border-emerald-100"
  },
  {
    title: "Listening Section",
    icon: Headphones,
    description: "Enhance accent comprehension and retention with real exam audio transcripts and questionnaires.",
    color: "bg-purple-500",
    lightColor: "bg-purple-50 text-purple-600 border-purple-100"
  },
  {
    title: "Speaking Section",
    icon: Mic,
    description: "Build confidence and fluency through mock conversation modules and vocabulary drills.",
    color: "bg-amber-500",
    lightColor: "bg-amber-50 text-amber-600 border-amber-100"
  },
];

const RESOURCES = [
  { title: "Practice Tests", count: "25+", desc: "Full-length mock exams" },
  { title: "Sample Essays", count: "100+", desc: "Band 8+ rated responses" },
  { title: "Vocabulary List", count: "5000+", desc: "High-yield academic terms" },
  { title: "Audio Lessons", count: "50+", desc: "Interactive pronunciation drills" },
];

export default function IELTSMaterialPage() {
  const [isPlaying, setIsPlaying] = useState(false);

  // Band Calculator State
  const [listening, setListening] = useState(6.0);
  const [reading, setReading] = useState(6.0);
  const [writing, setWriting] = useState(6.0);
  const [speaking, setSpeaking] = useState(6.0);

  // Modal State for Enrolment
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [submittingLead, setSubmittingLead] = useState(false);

  // Calculate Overall Band Score
  const calculateOverallBand = (l: number, r: number, w: number, s: number) => {
    const avg = (l + r + w + s) / 4;
    const decimal = avg - Math.floor(avg);
    if (decimal < 0.25) {
      return Math.floor(avg);
    } else if (decimal >= 0.25 && decimal < 0.75) {
      return Math.floor(avg) + 0.5;
    } else {
      return Math.ceil(avg);
    }
  };

  const overallBand = calculateOverallBand(listening, reading, writing, speaking);

  const getBandAdvice = (band: number) => {
    if (band >= 7.5) {
      return "Excellent! You are on track for top tier global universities. Keep practicing mock exams to maintain consistency.";
    } else if (band >= 6.5) {
      return "Good score! You meet requirements for most international universities. Focus on raising writing and speaking to reach Band 7.5+.";
    } else {
      return "Foundation level. Most universities require at least 6.5. We recommend starting with our intensive coaching programs to build core grammar and writing structures.";
    }
  };

  const handleEnrollSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leadName.trim() || !leadEmail.trim() || !leadPhone.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(leadEmail)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    const cleanPhone = leadPhone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }
    setSubmittingLead(true);
    try {
      await collegeService.createLead({
        name: leadName,
        email: leadEmail,
        phone: leadPhone,
        source: "website",
        courseInterest: "IELTS Preparation",
        message: `User wants to enroll in ${selectedPlan} program. Estimated overall band: ${overallBand}.`
      });
      toast.success("Query Submitted! Our counselor will contact you shortly.");
      setSelectedPlan(null);
      setLeadName("");
      setLeadEmail("");
      setLeadPhone("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit inquiry. Please try again.");
    } finally {
      setSubmittingLead(false);
    }
  };

  const renderSlider = (label: string, val: number, setVal: (v: number) => void) => {
    return (
      <div className="space-y-2">
        <div className="flex justify-between text-sm font-semibold">
          <span className="text-primary">{label}</span>
          <span className="text-accent font-bold bg-accent/5 px-2.5 py-0.5 rounded-md border border-accent/10">{val.toFixed(1)}</span>
        </div>
        <input
          type="range"
          min={1.0}
          max={9.0}
          step={0.5}
          value={val}
          onChange={(e) => setVal(parseFloat(e.target.value))}
          className="w-full accent-primary bg-secondary h-1.5 rounded-lg appearance-none cursor-pointer"
        />
      </div>
    );
  };

  return (
    <>
      <Toaster position="top-center" richColors />
      <PageHeader
        title="IELTS Academic & General Prep"
        subtitle="Comprehensive preparation materials, video libraries, and mock tests to achieve your target band"
        breadcrumbs={[{ label: "IELTS Prep" }]}
      />

      <main className="min-h-screen bg-secondary/35">
        <Container className="py-12 lg:py-16 space-y-16">

          {/* STATS HERO */}
          <section className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {RESOURCES.map((item, i) => (
              <div
                key={i}
                className="bg-background border border-border p-6 rounded-2xl text-center shadow-soft hover:shadow-md transition-all duration-300 relative overflow-hidden group hover:-translate-y-1"
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
                <p className="text-4xl font-extrabold text-primary mb-1 tracking-tight">{item.count}</p>
                <p className="font-bold text-foreground text-sm mb-1">{item.title}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </section>

          {/* INTERACTIVE BAND CALCULATOR WIDGET */}
          <section className="bg-background border border-border rounded-3xl p-8 lg:p-10 shadow-soft">
            <div className="grid lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-primary text-xs font-semibold">
                  <Calculator className="w-3.5 h-3.5" />
                  Practice Tool
                </div>
                <h2 className="text-3xl font-extrabold text-primary tracking-tight">IELTS Score & Band Estimator</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Drag the sliders to input your practice scores for each section. Our algorithm calculates your overall IELTS band score using standard official IELTS rounding conventions.
                </p>

                <div className="grid sm:grid-cols-2 gap-6 p-6 bg-secondary/30 border border-border rounded-2xl">
                  {renderSlider("Listening", listening, setListening)}
                  {renderSlider("Reading", reading, setReading)}
                  {renderSlider("Writing", writing, setWriting)}
                  {renderSlider("Speaking", speaking, setSpeaking)}
                </div>
              </div>

              <div className="lg:col-span-5 bg-gradient-to-br from-primary via-primary-light to-primary-topbar border border-primary/20 rounded-3xl p-6 lg:p-8 text-center text-white space-y-6 relative overflow-hidden shadow-xl">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(249,115,22,0.15),transparent)] pointer-events-none" />

                <div>
                  <p className="text-xs uppercase tracking-widest text-primary-200 font-bold">Estimated Score</p>
                  <div className="inline-flex items-center justify-center w-28 h-28 rounded-full bg-white/10 border-2 border-white/20 shadow-inner mt-3">
                    <span className="text-5xl font-black text-white">{overallBand.toFixed(1)}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-extrabold text-lg text-white">Overall Band Score</h3>
                  <p className="text-white/80 text-xs px-4 leading-relaxed bg-white/5 py-3 rounded-xl border border-white/10">
                    {getBandAdvice(overallBand)}
                  </p>
                </div>

                <Button
                  onClick={() => setSelectedPlan("Free Mock Evaluation")}
                  className="w-full h-11 bg-accent hover:bg-accent-hover text-white font-bold rounded-full shadow-lg transition-transform hover:scale-[1.02]"
                >
                  Book Free Evaluation Call
                </Button>
              </div>
            </div>
          </section>

          {/* CORE SECTIONS */}
          <section className="space-y-8">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-primary px-3 py-1 rounded-full bg-primary/5 border border-primary/20">
                Four Pillars of IELTS
              </span>
              <h2 className="text-3xl font-bold text-primary">Targeted Section Drills</h2>
              <p className="text-muted-foreground text-sm">
                Each section requires a unique set of skills. Our curated materials target exactly what the examiners evaluate.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {IELTS_SECTIONS.map((sec, i) => (
                <div
                  key={i}
                  className="bg-background border border-border rounded-2xl p-6 hover:shadow-soft transition-all duration-300 flex items-start gap-4 hover:border-primary/10 group"
                >
                  <div className={`${sec.color} text-white p-3.5 rounded-xl shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                    <sec.icon className="h-6 w-6" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-lg font-bold text-primary">{sec.title}</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{sec.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* COURSE MODULES */}
          <section className="space-y-10">
            <SectionHeader
              title="Prep Features & Helper Tools"
              subtitle="Everything you need to successfully crack the IELTS exam"
              className="mb-8 text-primary"
            />
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  title: "Timed Mock Interfaces",
                  desc: "Practice with 25+ timed tests that replicate the real IELTS exam layout.",
                  icon: Clock,
                  color: "text-blue-600 bg-blue-50 border-blue-100"
                },
                {
                  title: "Video Lessons",
                  desc: "Access 200+ detailed video lectures explaining task descriptors and formats.",
                  icon: Video,
                  color: "text-emerald-700 bg-emerald-50 border-emerald-100"
                },
                {
                  title: "Speaking Partner Drills",
                  desc: "Record and evaluate speaking cues or connect with mock interviewers.",
                  icon: Users,
                  color: "text-purple-600 bg-purple-50 border-purple-100"
                },
                {
                  title: "Band Estimator Algorithm",
                  desc: "Input your test scores to instantly calculate your overall and band-specific levels.",
                  icon: Award,
                  color: "text-accent bg-accent/5 border-accent/20"
                },
                {
                  title: "Grammar & Vocab Cards",
                  desc: "Train daily with 5,000+ flashcards based on Academic Word Lists.",
                  icon: BookOpen,
                  color: "text-pink-600 bg-pink-50 border-pink-100"
                },
                {
                  title: "Global Prep Access",
                  desc: "Log in anytime from desktop, tablet, or phone to sync your performance history.",
                  icon: Globe,
                  color: "text-cyan-600 bg-cyan-50 border-cyan-100"
                },
              ].map((module, i) => (
                <div key={i} className="bg-background border border-border p-6 rounded-2xl hover:shadow-soft transition-all duration-300 flex flex-col justify-between group">
                  <div>
                    <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${module.color} mb-4`}>
                      <module.icon className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-primary mb-1.5">{module.title}</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed mb-4">{module.desc}</p>
                  </div>
                  <div className="flex items-center gap-1.5 text-emerald-600 text-xs font-semibold">
                    <CheckCircle className="h-4 w-4" />
                    <span>Included in all programs</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* DEMO VIDEO */}
          <section className="bg-background border border-border rounded-3xl p-8 lg:p-12 shadow-soft">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
                  <Sparkles className="w-3.5 h-3.5" />
                  Expert Instructors
                </div>
                <h2 className="text-3xl font-extrabold text-primary tracking-tight">Learn from Certified Band 8.5+ Mentors</h2>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  Our curriculum is developed by senior examiners and language specialists. We focus on teaching strategies that maximize score descriptors for Writing Task coherence, Speaking Lexical Resource, and Reading speed.
                </p>
                <div className="space-y-3.5">
                  {[
                    "Proven success rate with over 85% scoring Band 7.5+",
                    "Direct feedback loops for Essay submissions within 24 hours",
                    "Customized study planners tailored to your weak areas",
                    "Dedicated speaking practice and interview anxiety relief"
                  ].map((point, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm">
                      <div className="flex-shrink-0 h-5 w-5 rounded-full bg-emerald-500 text-white flex items-center justify-center">
                        <CheckCircle className="h-3 w-3" />
                      </div>
                      <span className="text-foreground/90 font-medium">{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 via-primary/5 to-accent/10 border border-border shadow-md">
                {isPlaying ? (
                  <iframe
                    src="https://www.youtube.com/embed/sRFEVurcxXM?autoplay=1"
                    title="IELTS Prep Demo"
                    className="w-full h-full border-none"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <div
                    onClick={() => setIsPlaying(true)}
                    className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer group"
                  >
                    <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&fit=crop')" }} />
                    <div className="text-center relative z-10 p-6">
                      <PlayCircle className="h-16 w-16 text-primary mx-auto mb-3 group-hover:scale-110 transition-transform shadow-lg bg-white rounded-full" />
                      <p className="text-primary font-bold text-sm">Watch IELTS Preparation Demo</p>
                      <p className="text-muted-foreground text-xs mt-1">10-minute strategy overview</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* PRICING PLANS */}


          {/* CTA BOARD */}
          <section className="bg-gradient-to-br from-primary via-primary-light to-primary-topbar rounded-3xl p-10 md:p-16 text-white text-center border border-primary-500/10 relative overflow-hidden shadow-xl">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.1)_0%,transparent_60%)] pointer-events-none" />
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 relative z-10">
              Start Your IELTS Success Journey Today
            </h2>
            <p className="text-base text-primary-200 mb-8 max-w-xl mx-auto leading-relaxed relative z-10">
              Join thousands of students who achieved their target band score. Try our sample test and schedule a free counseling slot.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
              <Button
                onClick={() => setSelectedPlan("Free Evaluation Call")}
                size="lg"
                className="h-12 px-8 bg-white text-primary hover:bg-primary-50 font-bold rounded-full shadow-lg"
              >
                <Globe className="mr-2 h-4 w-4 text-primary" />
                Get Free Demo
              </Button>
              <Link href="/top-courses">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-8 border border-white/20 hover:bg-white/10 text-white font-bold rounded-full"
                >
                  View All Courses
                </Button>
              </Link>
            </div>
          </section>

        </Container>
      </main>

      {/* ENROLMENT DIALOG MODAL */}
      {selectedPlan && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-border">
            <button
              onClick={() => setSelectedPlan(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-4">
              <div>
                <Badge className="bg-primary/5 text-primary border border-primary/10 mb-1">
                  Enrolment Query
                </Badge>
                <h3 className="text-xl font-bold text-primary">
                  {selectedPlan}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  Fill in your details below and an academic counselor will call you within 24 hours to confirm your registration.
                </p>
              </div>

              <form onSubmit={handleEnrollSubmit} className="space-y-4 pt-2">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">Your Name</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. john@example.com"
                    required
                    value={leadEmail}
                    onChange={(e) => setLeadEmail(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">Mobile Number</label>
                  <input
                    type="tel"
                    placeholder="e.g. +91 9999999999"
                    required
                    value={leadPhone}
                    onChange={(e) => setLeadPhone(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submittingLead}
                  className="w-full h-11 bg-primary hover:bg-primary-light text-white font-bold rounded-xl shadow-md mt-2 flex items-center justify-center gap-1.5"
                >
                  {submittingLead ? "Submitting Request..." : "Request Call Back"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
