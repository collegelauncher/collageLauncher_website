"use client";

import { useState, useMemo } from "react";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/shared/PageHeader";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/shared/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/shared/Badge";
import { useColleges, MappedCollege } from "@/features/colleges/hooks/useColleges";
import { 
  Calendar, Clock, ArrowRight, GraduationCap, Building2, 
  FileText, Users, Star, AlertCircle, CheckCircle, Sparkles, X, MapPin
} from "lucide-react";
import Link from "next/link";
import { collegeService } from "@/services/college.service";
import { toast, Toaster } from "sonner";

const ADMISSION_DATES = [
  { month: "January - March", event: "Entrance Exam Registration", status: "upcoming" },
  { month: "April - May", event: "Entrance Exams (JEE, NEET, CAT)", status: "active" },
  { month: "May - June", event: "Result Declaration & Rank Lists", status: "upcoming" },
  { month: "June - July", event: "Centralised Counselling & Seat Allocation", status: "upcoming" },
  { month: "July - August", event: "Document Verification & Admissions Begin", status: "upcoming" },
  { month: "September", event: "Academic Session Commencement", status: "upcoming" },
];

const TIPS = [
  "Start preparing early for core entrance examinations",
  "Keep academic transcripts and category certificates ready",
  "Research college placement matrices and NIRF rankings thoroughly",
  "Compare complete course fee breakdowns & scholarship criteria",
  "Apply to safety and backup institutions side-by-side",
  "Submit applications before key early admission deadlines"
];

const STREAM_OPTIONS = [
  { value: "Engineering", label: "Engineering (B.Tech/M.Tech)" },
  { value: "Management", label: "Management (MBA/BBA)" },
  { value: "Medical", label: "Medical (MBBS/BDS/Pharma)" },
  { value: "Science", label: "Sciences (B.Sc/M.Sc)" },
  { value: "Computer", label: "Computer Applications (BCA/MCA)" },
  { value: "Law", label: "Law (LLB/LLM)" },
];

export default function Admission2026Page() {
  const { colleges, isLoading } = useColleges();
  
  // Recommender State
  const [marks, setMarks] = useState(75);
  const [stream, setStream] = useState("Engineering");
  const [budget, setBudget] = useState("3L"); // 1L, 3L, 5L, 10L
  const [showRecommender, setShowRecommender] = useState(false);

  // Apply Modal State
  const [selectedCollege, setSelectedCollege] = useState<MappedCollege | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [submittingLead, setSubmittingLead] = useState(false);

  // Parse tuition fee string to number
  const getNumericFee = (feeString: string) => {
    // e.g. "₹1,50,000/year" -> 150000
    const numbersOnly = feeString.replace(/[^0-9]/g, "");
    const parsed = parseInt(numbersOnly, 10);
    return isNaN(parsed) ? 150000 : parsed;
  };

  // Recommender Filtering Logic
  const recommendedColleges = useMemo(() => {
    if (!colleges || colleges.length === 0) return [];

    return colleges
      .filter((college) => {
        // 1. Match category
        if (college.category.toLowerCase() !== stream.toLowerCase()) return false;

        // 2. Match fee budget
        const fee = getNumericFee(college.tuitionFee.domestic);
        if (budget === "1L" && fee > 100000) return false;
        if (budget === "3L" && (fee < 100000 || fee > 300000)) return false;
        if (budget === "5L" && (fee < 300000 || fee > 500000)) return false;
        if (budget === "10L" && fee < 500000) return false;

        return true;
      })
      // Sort by ranking (highest rank first, meaning lowest rank number)
      .sort((a, b) => a.ranking - b.ranking)
      .slice(0, 3);
  }, [colleges, stream, budget]);

  const handleApplySubmit = async (e: React.FormEvent) => {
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
        courseInterest: `${stream} Course`,
        message: `User applied to ${selectedCollege?.name} via 2026 Admission Recommender. Profile marks: ${marks}%.`
      });
      toast.success("Application registered! An admissions guide will contact you shortly.");
      setSelectedCollege(null);
      setLeadName("");
      setLeadEmail("");
      setLeadPhone("");
    } catch (err) {
      console.error(err);
      toast.error("Failed to register application. Please try again.");
    } finally {
      setSubmittingLead(false);
    }
  };

  return (
    <>
      <Toaster position="top-center" richColors />
      <PageHeader
        title="Admission 2026"
        subtitle="Your complete guide to college admissions in India"
        breadcrumbs={[{ label: "Admission 2026" }]}
      />

      <main className="min-h-screen bg-secondary/35">
        <Container className="py-12">
          
          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
            <Badge variant="warning" className="mb-2">2026 Batch Admissions</Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold text-primary tracking-tight">
              Admissions Are Now Open
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Get step-by-step guidance for college admissions. From entrance exams to final enrollment, 
              we're here to help you secure your dream college.
            </p>
            <div className="flex flex-wrap justify-center gap-4 pt-2">
              <Button onClick={() => setShowRecommender(true)} size="lg" className="rounded-full bg-primary hover:bg-primary-light text-white font-bold h-12 px-6">
                Start Screening & Matching
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Link href="/colleges">
                <Button size="lg" variant="outline" className="rounded-full border-border text-primary hover:bg-secondary font-bold h-12 px-6">
                  Explore Colleges
                </Button>
              </Link>
            </div>
          </div>

          {/* DYNAMIC SCREENING & RECOMMENDATION ENGINE */}
          {showRecommender && (
            <section className="mb-16 bg-background border border-border rounded-3xl p-8 lg:p-10 shadow-soft space-y-8 animate-[fadeIn_.25s_ease_forwards]">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-primary text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    AI Profiling
                  </div>
                  <h2 className="text-2xl font-bold text-primary">Admission Pre-Screening & Matching</h2>
                  <p className="text-muted-foreground text-xs">Input your target specifications to receive instant matching recommendations.</p>
                </div>
                <button 
                  onClick={() => setShowRecommender(false)}
                  className="text-muted-foreground hover:text-primary transition-colors p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-6 p-6 bg-secondary/30 border border-border rounded-2xl">
                {/* Academic Marks */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-primary">
                    <span>Class 12th / Grad Score</span>
                    <span className="text-accent">{marks}%</span>
                  </div>
                  <input 
                    type="range"
                    min={50}
                    max={100}
                    step={1}
                    value={marks}
                    onChange={(e) => setMarks(parseInt(e.target.value))}
                    className="w-full h-1.5 rounded-lg bg-border accent-primary cursor-pointer mt-2"
                  />
                  <p className="text-[10px] text-muted-foreground">Used to evaluate basic institute cut-off eligibility.</p>
                </div>

                {/* Stream Interest */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-primary">Preferred Stream</label>
                  <select 
                    value={stream}
                    onChange={(e) => setStream(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    {STREAM_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Annual Budget */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-primary">Annual Tuition Fee Budget</label>
                  <select 
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="1L">Below ₹1 Lakh / year</option>
                    <option value="3L">₹1 – 3 Lakhs / year</option>
                    <option value="5L">₹3 – 5 Lakhs / year</option>
                    <option value="10L">Above ₹5 Lakhs / year</option>
                  </select>
                </div>
              </div>

              {/* Recommended Colleges List */}
              <div className="space-y-6">
                <h3 className="font-bold text-primary text-lg flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-accent" />
                  Top Recommended Colleges for You
                </h3>

                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary mx-auto" />
                  </div>
                ) : recommendedColleges.length === 0 ? (
                  <div className="text-center py-8 bg-secondary/25 border border-border rounded-xl space-y-2">
                    <AlertCircle className="w-8 h-8 text-amber-500 mx-auto" />
                    <p className="font-bold text-primary text-sm">No exact college matching your budget was found.</p>
                    <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                      Try selecting a different tuition fee budget range or course stream to browse institutional profiles.
                    </p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-3 gap-6">
                    {recommendedColleges.map((college) => (
                      <div 
                        key={college.id}
                        className="bg-background border border-border rounded-2xl overflow-hidden hover:shadow-soft hover:border-primary/10 transition-all duration-300 flex flex-col justify-between"
                      >
                        <div>
                          <div className="relative aspect-[16/10] overflow-hidden bg-secondary">
                            <img 
                              src={college.image} 
                              alt={college.name} 
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute left-3 top-3">
                              <span className="rounded-full bg-primary text-white px-2.5 py-0.5 text-[10px] font-bold uppercase">
                                Rank #{college.ranking}
                              </span>
                            </div>
                          </div>
                          <div className="p-4 space-y-2">
                            <span className="text-[10px] text-accent font-bold uppercase tracking-wider">{college.category}</span>
                            <h4 className="font-bold text-primary text-base line-clamp-1">{college.name}</h4>
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                              <span>{college.city}, {college.state}</span>
                            </div>
                            <div className="pt-2 border-t border-border flex justify-between text-xs font-semibold">
                              <span className="text-muted-foreground">Fees:</span>
                              <span className="text-emerald-600">{college.tuitionFee.domestic}</span>
                            </div>
                          </div>
                        </div>

                        <div className="p-4 pt-0">
                          <Button 
                            onClick={() => setSelectedCollege(college)}
                            className="w-full bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-xl h-10"
                          >
                            Quick Apply
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Timeline Section */}
          <section className="mb-16">
            <SectionHeader
              title="Admission Timeline 2026"
              subtitle="Important dates to keep track of"
              className="mb-10 text-primary"
            />
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ADMISSION_DATES.map((item, i) => (
                <Card
                  key={i}
                  className={`p-6 relative overflow-hidden transition-all hover:shadow-soft ${
                    item.status === "active"
                      ? "border-primary-200 bg-primary-50/20 ring-1 ring-primary/20 shadow-sm"
                      : "border-border bg-background"
                  }`}
                >
                  {item.status === "active" && (
                    <div className="absolute top-0 right-0 bg-primary text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg uppercase tracking-wide">
                      ACTIVE
                    </div>
                  )}
                  <div className="mb-3">
                    <Badge variant="default" className="bg-accent-light text-accent-hover border-accent-light text-xs font-bold">
                      {item.month}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-primary mb-2">{item.event}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {item.status === "active"
                      ? "Applications actively processing on central portal."
                      : "Prepare documentation details beforehand."}
                  </p>
                </Card>
              ))}
            </div>
          </section>

          {/* Why Choose Us */}
          <section className="mb-16">
            <SectionHeader
              title="Why Choose EduPortal for Admissions?"
              subtitle="Your trusted admission partner"
              className="mb-10 text-primary"
            />
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { icon: GraduationCap, title: "500+ Colleges", desc: "Top institutions across India" },
                { icon: Users, title: "Expert Counselors", desc: "10+ years of experience" },
                { icon: FileText, title: "Document Help", desc: "Application & documentation support" },
                { icon: Star, title: "98% Success Rate", desc: "High admission conversion" },
              ].map((item, i) => (
                <Card key={i} className="p-6 text-center shadow-soft border-border bg-background hover:-translate-y-1 transition-all duration-300">
                  <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-light text-accent mb-4">
                    <item.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-lg font-bold text-primary mb-2">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* Tips Section */}
          <section className="mb-16">
            <SectionHeader
              title="Pro Tips for Admission Success"
              subtitle="Make your application stand out"
              className="mb-10 text-primary"
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {TIPS.map((tip, i) => (
                <Card key={i} className="p-5 flex items-start gap-4 shadow-soft border-border bg-background">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-primary/5 text-primary flex items-center justify-center font-black">
                    {i + 1}
                  </div>
                  <p className="text-sm text-primary font-medium leading-relaxed">{tip}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* CTA Section */}
          <section className="bg-gradient-to-br from-primary via-primary-light to-primary-topbar rounded-3xl p-10 md:p-16 text-white text-center shadow-xl relative overflow-hidden border border-primary-500/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.1)_0%,transparent_60%)] pointer-events-none" />
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-4 relative z-10">
              Ready to Start Your Admission Journey?
            </h2>
            <p className="text-base text-primary-200 mb-8 max-w-xl mx-auto leading-relaxed relative z-10">
              Book a free counseling session with our experts and get personalized guidance for your dream college.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
              <Button
                onClick={() => setShowRecommender(true)}
                size="lg"
                className="h-12 px-8 bg-white text-primary hover:bg-primary-50 font-bold rounded-full shadow-lg"
              >
                Book Free Counseling
              </Button>
              <Link href="/colleges">
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 px-8 border border-white/20 hover:bg-white/10 text-white font-bold rounded-full"
                >
                  Browse Colleges
                </Button>
              </Link>
            </div>
          </section>
        </Container>
      </main>

      {/* LEAD DIALOG MODAL */}
      {selectedCollege && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 border border-border">
            <button 
              onClick={() => setSelectedCollege(null)}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-4">
              <div>
                <Badge className="bg-primary/5 text-primary border border-primary/10 mb-1">
                  Quick College Application
                </Badge>
                <h3 className="text-xl font-bold text-primary line-clamp-2">
                  {selectedCollege.name}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  Submit your contact details to request direct pre-screening evaluation and check eligibility criteria for admission in the 2026 intake batch.
                </p>
              </div>

              <form onSubmit={handleApplySubmit} className="space-y-4 pt-2">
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
                  {submittingLead ? "Submitting Request..." : "Register Admission Request"}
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
