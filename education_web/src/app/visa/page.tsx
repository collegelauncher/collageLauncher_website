"use client";

import { useState } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/shared/Badge";
import { 
  ShieldCheck, CheckCircle2, 
  ArrowRight, Sparkles, X, HelpCircle
} from "lucide-react";
import Link from "next/link";
import { collegeService } from "@/services/college.service";
import { toast, Toaster } from "sonner";

interface ChecklistItem {
  id: string;
  label: string;
  desc: string;
}

interface CountryData {
  name: string;
  visaType: string;
  description: string;
  checklist: ChecklistItem[];
}

const COUNTRY_DATABASES: Record<string, CountryData> = {
  usa: {
    name: "United States",
    visaType: "F-1 Student Visa",
    description: "Requires direct embassy face-to-face interviews and verification of liquid funds.",
    checklist: [
      { id: "us_1", label: "Signed Form I-20", desc: "Official certificate of eligibility from a SEVP-approved school." },
      { id: "us_2", label: "SEVIS I-901 Receipt", desc: "Proof of SEVIS fee payment ($350) paid online before the interview." },
      { id: "us_3", label: "DS-160 Barcode Confirmation", desc: "Confirmation page of the online non-immigrant visa application." },
      { id: "us_4", label: "Visa Appointment Confirmation", desc: "Official printout confirming biometric and interview slots." },
      { id: "us_5", label: "Sponsor Bank Statements", desc: "Original statements showing liquid funds to cover 1st year expenses." },
      { id: "us_6", label: "Academic Transcripts & Test Scores", desc: "10th/12th marksheets, graduation degrees, and GRE/TOEFL/IELTS score sheets." }
    ]
  },
  uk: {
    name: "United Kingdom",
    visaType: "Student Route Visa",
    description: "Points-based visa system evaluating university confirmation, finances, and English skills.",
    checklist: [
      { id: "uk_1", label: "CAS (Confirmation of Acceptance for Studies)", desc: "Electronic reference number issued by your sponsor university." },
      { id: "uk_2", label: "28-Day Bank Statement", desc: "Financial proof showing tuition + maintenance funds held for 28 consecutive days." },
      { id: "uk_3", label: "IHS (Immigration Health Surcharge) Receipt", desc: "Proof of payment to access the UK's National Health Service." },
      { id: "uk_4", label: "Tuberculosis (TB) Test Certificate", desc: "Cleared chest X-ray certificate from an approved medical clinic." },
      { id: "uk_5", label: "Transcripts Listed on CAS", desc: "Academic marksheets and English test certifications specified in the CAS document." }
    ]
  },
  canada: {
    name: "Canada",
    visaType: "Study Permit",
    description: "Faster processing through Student Direct Stream (SDS) requiring GIC and upfront tuition payment.",
    checklist: [
      { id: "ca_1", label: "Letter of Acceptance (LOA)", desc: "Firm offer letter from a Canadian Designated Learning Institution (DLI)." },
      { id: "ca_2", label: "Provincial Attestation Letter (PAL)", desc: "Required regional validation letter matching government intake caps." },
      { id: "ca_3", label: "GIC Receipt ($20,635 CAD)", desc: "Guaranteed Investment Certificate proving living cost coverage." },
      { id: "ca_4", label: "1st Year Tuition Payment Receipt", desc: "Official receipt proving payment of first year's academic fees." },
      { id: "ca_5", label: "Upfront Medical Exam", desc: "Verification sheet from a panel physician conducting immigration health checks." },
      { id: "ca_6", label: "IELTS Score Card (SDS)", desc: "Proof of English proficiency with at least 6.0 bands overall." }
    ]
  },
  germany: {
    name: "Germany",
    visaType: "National Student Visa",
    description: "Requires opening a Blocked Account and obtaining student health insurance.",
    checklist: [
      { id: "de_1", label: "Admission Letter (Zulassungsbescheid)", desc: "Offer letter from a German public or recognized private university." },
      { id: "de_2", label: "Sperrkonto (Blocked Account) Confirmation", desc: "Official letter showing deposit of €11,904 in a German bank." },
      { id: "de_3", label: "German Health Insurance Cover", desc: "Proof of public (TK/AOK) or private health insurance policy." },
      { id: "de_4", label: "Academic Degree Certificates", desc: "Original APS certificate (for Indian applicants) along with marksheets." },
      { id: "de_5", label: "Language Proficiency Certificate", desc: "German language skills (Goethe/TestDaF) or English (IELTS) verification." }
    ]
  }
};

const SIMULATOR_QUESTIONS: Record<string, { q: string; tip: string; sample: string }[]> = {
  usa: [
    {
      q: "Why do you want to study in the United States instead of India?",
      tip: "Avoid talking about working in the US. Highlight the practical and research-oriented curriculum, state-of-the-art labs, and how the global exposure will elevate your career prospects upon returning to India.",
      sample: "The US higher education system offers an unmatched practical learning framework with flexible curricula. In India, courses are highly theory-based. Studying in the US will give me access to advanced laboratory coursework and industry-standard research methodologies, which are crucial for my goal to become a senior systems analyst in India."
    },
    {
      q: "Why did you choose this specific university?",
      tip: "Show that you have researched the college. Mention specific professors, course modules, or research facilities that align with your career goals.",
      sample: "I chose this university because of its specialized curriculum in Cloud Architecture. Specifically, Professor John's ongoing research on distributed systems matches my thesis goals. Moreover, the university's cloud laboratory will allow me to gain hands-on expertise with large-scale data infrastructure."
    },
    {
      q: "Who is sponsoring your education and what is their source of income?",
      tip: "Be clear and confident. State the relationship and their annual income, and assure the officer that the funds are fully liquid and ready to be used for your studies.",
      sample: "My education is sponsored by my father. He is a senior manager at Tata Consultancy Services with an annual income of ₹18 Lakhs. We have also secured an education loan of ₹25 Lakhs from SBI. Together, these funds are fully ready to cover my tuition fees and living expenses, as documented in my financial file."
    },
    {
      q: "What are your plans after graduation?",
      tip: "You must demonstrate strong ties to your home country. State a clear, specific job title or company you plan to target in India after you complete your degree.",
      sample: "Immediately after graduation, I plan to return to India and join top tech consultancies like Infosys or Wipro as a Senior Project Consultant. The digital transformation sector in India is expanding rapidly, and there is a high demand for professionals with specialized global master's degrees in technology management."
    }
  ],
  uk: [
    {
      q: "Why choose the UK for your master's degree instead of other countries?",
      tip: "Focus on the intensity of UK programs (1-year master's degrees save time and cost) and the historic reputation of UK universities for quality control.",
      sample: "The UK is globally recognized for high-standard academic quality audits. Furthermore, the 1-year master's degree program is highly intensive and allows me to re-enter the corporate workforce in India a year earlier compared to 2-year programs in India or the US, saving both opportunity cost and living expenses."
    },
    {
      q: "How does this course fit into your previous qualifications and career path?",
      tip: "Explain the connection. Show how the modules build directly on your bachelor's degree to prepare you for the next step.",
      sample: "I completed my Bachelor's in Business Administration. This MSc in International Business will bridge the gap by teaching me cross-border trade operations and global supply networks. This matches my goal to join multinational firms in Delhi as an import-export logistics supervisor."
    }
  ]
};

export default function VisaPage() {
  // Checklist State
  const [selectedCountry, setSelectedCountry] = useState<string>("usa");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  // Simulator State
  const [simCountry, setSimCountry] = useState<string>("usa");
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [userResponse, setUserResponse] = useState<string>("");
  const [showFeedback, setShowFeedback] = useState<boolean>(false);

  // Lead Modal States
  const [showLeadModal, setShowLeadModal] = useState<boolean>(false);
  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [preferredCountry, setPreferredCountry] = useState("United States");
  const [courseInterest, setCourseInterest] = useState("");
  const [intake, setIntake] = useState("Fall 2026");
  const [qualification, setQualification] = useState("Bachelor's Degree");
  const [leadMessage, setLeadMessage] = useState("");
  const [submittingLead, setSubmittingLead] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const activeCountryData = COUNTRY_DATABASES[selectedCountry];
  const simulatorQuestions = SIMULATOR_QUESTIONS[simCountry] || [];
  const currentQuestion = simulatorQuestions[currentQuestionIdx];

  const handleCheckboxChange = (id: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: Record<string, string> = {};
    if (!leadName.trim()) newErrors.name = "Full name is required";
    if (!leadEmail.trim()) {
      newErrors.email = "Email is required";
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(leadEmail)) {
        newErrors.email = "Invalid email address";
      }
    }
    if (!leadPhone.trim()) {
      newErrors.phone = "Mobile number is required";
    } else {
      const cleanPhone = leadPhone.replace(/\D/g, "");
      if (cleanPhone.length < 10) {
        newErrors.phone = "Must be a valid 10-digit number";
      }
    }
    if (!preferredCountry) newErrors.preferredCountry = "Preferred country is required";
    if (!courseInterest.trim()) newErrors.course = "Course interest is required";
    if (!intake) newErrors.intake = "Intake session is required";
    if (!qualification) newErrors.qualification = "Qualification is required";

    if (Object.keys(newErrors).length > 0) {
      setValidationErrors(newErrors);
      toast.error("Please fix the validation errors.");
      return;
    }
    setValidationErrors({});
    setSubmittingLead(true);
    try {
      await collegeService.createLead({
        name: leadName,
        email: leadEmail,
        phone: leadPhone,
        preferredCountry,
        course: courseInterest,
        intake,
        qualification,
        message: leadMessage,
        leadType: "Visa Counseling",
        source: "website"
      } as any);
      toast.success("Request Submitted! Our Visa Expert will call you to schedule a session.");
      setShowLeadModal(false);
      setLeadName("");
      setLeadEmail("");
      setLeadPhone("");
      setCourseInterest("");
      setLeadMessage("");
      setValidationErrors({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit inquiry. Please try again.");
    } finally {
      setSubmittingLead(false);
    }
  };

  return (
    <div className="bg-secondary/35 min-h-screen text-foreground">
      <Toaster position="top-center" richColors />
      <PageHeader
        title="Student Visa Guidance & Audits"
        subtitle="Get step-by-step guidance on international student visa applications, mock interview prep, and document verification"
        breadcrumbs={[{ label: "Colleges", href: "/colleges" }, { label: "Visa Guidance" }]}
      />

      <Container className="py-12 lg:py-16 space-y-16">
        
        {/* INTERACTIVE DOCUMENT CHECKLIST WIDGET */}
        <section className="bg-background border border-border rounded-3xl p-8 lg:p-10 shadow-soft space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-primary text-xs font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Interactive Checklist
              </div>
              <h2 className="text-2xl font-bold text-primary">Required Document Verification</h2>
              <p className="text-muted-foreground text-xs">Select your destination to customize and check off required documents.</p>
            </div>
            
            <div className="flex flex-wrap gap-2 shrink-0">
              {Object.keys(COUNTRY_DATABASES).map((key) => (
                <Button
                  key={key}
                  variant={selectedCountry === key ? "primary" : "outline"}
                  onClick={() => setSelectedCountry(key)}
                  size="sm"
                  className="rounded-full text-xs font-semibold px-4 h-9 uppercase"
                >
                  {COUNTRY_DATABASES[key].name}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 items-stretch">
            {/* Checklist details left */}
            <div className="lg:col-span-8 space-y-4">
              <div className="p-4 bg-secondary/35 border border-border rounded-xl">
                <h3 className="font-bold text-primary text-sm uppercase tracking-wide mb-1">
                  {activeCountryData.visaType} Details
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {activeCountryData.description} Track your documents by checking the boxes below.
                </p>
              </div>

              <div className="grid gap-3">
                {activeCountryData.checklist.map((item) => (
                  <div 
                    key={item.id}
                    onClick={() => handleCheckboxChange(item.id)}
                    className={`flex items-start gap-4 p-4 rounded-xl border cursor-pointer select-none transition-all ${
                      checkedItems[item.id] 
                        ? "border-emerald-200 bg-emerald-50/20 shadow-sm" 
                        : "border-border bg-background hover:bg-secondary/10"
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={!!checkedItems[item.id]}
                      onChange={() => {}} // Handled by div onClick
                      className="mt-1 h-4 w-4 shrink-0 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="space-y-0.5">
                      <h4 className={`font-bold text-sm leading-none ${checkedItems[item.id] ? "text-emerald-700 line-through" : "text-primary"}`}>
                        {item.label}
                      </h4>
                      <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Verification card right */}
            <div className="lg:col-span-4 bg-gradient-to-br from-primary via-primary-light to-primary-topbar border border-primary/20 rounded-3xl p-6 lg:p-8 text-white flex flex-col justify-between shadow-lg relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(59,130,246,0.1),transparent)] pointer-events-none" />
              <div className="relative z-10 space-y-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 border border-white/20 text-white">
                  <ShieldCheck className="h-6 w-6 text-accent" />
                </div>
                <h3 className="text-xl font-bold">Document Audit Service</h3>
                <p className="text-white/80 text-xs leading-relaxed">
                  Avoid visa flags or rejections. Our certified visa counsels perform direct verification checks on your bank sponsor letters, CAS formats, or I-20 transcripts to ensure compliance with consulate regulations.
                </p>
                <div className="pt-2">
                  <div className="flex justify-between items-center text-xs py-2 border-y border-white/10">
                    <span className="text-white/60">Selected Country:</span>
                    <span className="font-bold text-accent uppercase">{selectedCountry}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs py-2">
                    <span className="text-white/60">Documents Checked:</span>
                    <span className="font-bold text-emerald-400">
                      {activeCountryData.checklist.filter(item => checkedItems[item.id]).length} / {activeCountryData.checklist.length}
                    </span>
                  </div>
                </div>
              </div>

              <Button 
                onClick={() => setShowLeadModal(true)}
                className="w-full h-11 bg-accent hover:bg-accent-hover text-white font-bold rounded-full shadow-lg relative z-10 transition-transform hover:scale-[1.02] mt-6"
              >
                Submit Documents for Review
              </Button>
            </div>
          </div>
        </section>

        {/* INTERACTIVE EMBASSY INTERVIEW SIMULATOR */}
        <section className="bg-background border border-border rounded-3xl p-8 lg:p-10 shadow-soft space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-5">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-primary text-xs font-semibold">
                <HelpCircle className="w-3.5 h-3.5" />
                Mock simulator
              </div>
              <h2 className="text-2xl font-bold text-primary">Consulate Mock Interview Practice</h2>
              <p className="text-muted-foreground text-xs">Practice answering crucial interview questions designed by ex-visa officers.</p>
            </div>

            <div className="flex gap-2">
              <Button
                variant={simCountry === "usa" ? "primary" : "outline"}
                onClick={() => {
                  setSimCountry("usa");
                  setCurrentQuestionIdx(0);
                  setUserResponse("");
                  setShowFeedback(false);
                }}
                size="sm"
                className="rounded-full text-xs font-semibold px-4 h-9"
              >
                US (F-1) Questions
              </Button>
              <Button
                variant={simCountry === "uk" ? "primary" : "outline"}
                onClick={() => {
                  setSimCountry("uk");
                  setCurrentQuestionIdx(0);
                  setUserResponse("");
                  setShowFeedback(false);
                }}
                size="sm"
                className="rounded-full text-xs font-semibold px-4 h-9"
              >
                UK Student Route
              </Button>
            </div>
          </div>

          <div className="bg-secondary/30 border border-border rounded-2xl p-6 space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                V
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Visa Officer Question {currentQuestionIdx + 1} of {simulatorQuestions.length}</p>
                <p className="font-bold text-primary text-base leading-relaxed">
                  "{currentQuestion?.q}"
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-primary">Your Practice Answer</label>
              <textarea 
                rows={4}
                value={userResponse}
                onChange={(e) => setUserResponse(e.target.value)}
                placeholder="Type your response here to cross-reference with expert advice..."
                className="w-full p-3.5 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                <Button 
                  onClick={() => setShowFeedback(true)}
                  disabled={!userResponse.trim()}
                  className="bg-primary hover:bg-primary-light text-white text-xs font-bold px-5 h-10 rounded-full"
                >
                  Verify Response Tips
                </Button>
                {showFeedback && (
                  <Button 
                    variant="outline"
                    onClick={() => {
                      setUserResponse("");
                      setShowFeedback(false);
                    }}
                    className="border-border text-primary text-xs font-bold px-4 h-10 rounded-full hover:bg-secondary"
                  >
                    Reset Answer
                  </Button>
                )}
              </div>

              <div className="flex items-center gap-2">
                <Button 
                  variant="ghost"
                  disabled={currentQuestionIdx === 0}
                  onClick={() => {
                    setCurrentQuestionIdx(prev => prev - 1);
                    setUserResponse("");
                    setShowFeedback(false);
                  }}
                  className="text-xs font-bold"
                >
                  Previous
                </Button>
                <Button 
                  variant="ghost"
                  disabled={currentQuestionIdx === simulatorQuestions.length - 1}
                  onClick={() => {
                    setCurrentQuestionIdx(prev => prev + 1);
                    setUserResponse("");
                    setShowFeedback(false);
                  }}
                  className="text-xs font-bold"
                >
                  Next Question →
                </Button>
              </div>
            </div>

            {showFeedback && (
              <div className="grid md:grid-cols-2 gap-6 p-5 bg-background border border-border rounded-xl mt-4 animate-[fadeIn_.2s_ease_forwards]">
                <div className="space-y-2">
                  <h4 className="font-bold text-xs text-amber-600 uppercase tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Evaluation Tip
                  </h4>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {currentQuestion?.tip}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-bold text-xs text-emerald-600 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Model Answer Blueprint
                  </h4>
                  <p className="text-xs text-foreground font-medium leading-relaxed italic bg-emerald-50/10 p-3 rounded-lg border border-emerald-100">
                    "{currentQuestion?.sample}"
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 bg-primary/5 border border-primary/20 rounded-2xl">
            <p className="text-xs text-muted-foreground text-center sm:text-left leading-relaxed">
              Want a comprehensive preparation report? Book a live Zoom simulation with our overseas visa advisor.
            </p>
            <Button 
              onClick={() => setShowLeadModal(true)}
              className="bg-primary hover:bg-primary-light text-white text-xs font-bold rounded-full h-10 px-5 shrink-0"
            >
              Book 1-on-1 Visa Simulation
            </Button>
          </div>
        </section>

        {/* BOOK CONSULTATION REDIRECT */}
        <section className="bg-background border border-border rounded-3xl p-8 lg:p-12 shadow-soft grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              Visa Approval Rate: 98%
            </div>
            <h2 className="text-3xl font-extrabold text-primary tracking-tight">Talk to a Certified Student Visa Expert</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Don't risk a visa rejection. Get expert documentation auditing, funds statement evaluation, and actual embassy mock interview preparations. Book a free consultation with our verified overseas counsel.
            </p>
            <div className="grid sm:grid-cols-2 gap-3.5">
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Expert documentation auditing to identify flags early</span>
              </div>
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Embassy mock interview drills with experienced counselors</span>
              </div>
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Financial document verification and GIC/Sponsor advice</span>
              </div>
              <div className="flex gap-2.5 text-xs text-foreground font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span>Assistance with booking biometric & submission slots</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-gradient-to-br from-primary/5 via-primary/10 to-accent/5 border border-primary/20 rounded-2xl p-6 lg:p-8 text-center space-y-5">
            <h3 className="font-bold text-lg text-primary">Schedule Free Visa Counseling</h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Share your target study destination, offer letter status, and background. Our visa desk will get in touch with you.
            </p>
            <div className="pt-2">
              <Button 
                onClick={() => setShowLeadModal(true)}
                className="w-full rounded-full font-bold shadow-md shadow-primary/10 py-3 flex items-center justify-center gap-1.5 hover:scale-[1.02] transition-transform bg-primary hover:bg-primary-light text-white h-11"
              >
                Book Free Visa Counsel
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-[10px] text-muted-foreground">
              Speak to our consultants over Zoom or Phone.
            </p>
          </div>
        </section>

      </Container>

      {/* LEAD DIALOG MODAL */}
      {showLeadModal && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-border">
            <button 
              onClick={() => {
                setShowLeadModal(false);
                setValidationErrors({});
              }}
              className="absolute right-4 top-4 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="space-y-4">
              <div>
                <Badge className="bg-primary/5 text-primary border border-primary/10 mb-1">
                  Visa Counseling Registration
                </Badge>
                <h3 className="text-xl font-bold text-primary">
                  Student Visa Support Desk
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed mt-1">
                  Submit your details and study objectives. A senior counselor will review your application requirements and guide you through the process.
                </p>
              </div>

              <form onSubmit={handleLeadSubmit} className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Full Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.name ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {validationErrors.name && (
                      <p className="text-[10px] text-red-500 font-semibold">{validationErrors.name}</p>
                    )}
                  </div>

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Email Address *</label>
                    <input 
                      type="email" 
                      placeholder="e.g. john@example.com"
                      value={leadEmail}
                      onChange={(e) => setLeadEmail(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.email ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {validationErrors.email && (
                      <p className="text-[10px] text-red-500 font-semibold">{validationErrors.email}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Phone */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Mobile Number *</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +91 9999999999"
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.phone ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {validationErrors.phone && (
                      <p className="text-[10px] text-red-500 font-semibold">{validationErrors.phone}</p>
                    )}
                  </div>

                  {/* Preferred Country */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Preferred Country *</label>
                    <select 
                      value={preferredCountry}
                      onChange={(e) => setPreferredCountry(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.preferredCountry ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    >
                      <option value="United States">United States</option>
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Germany">Germany</option>
                      <option value="Australia">Australia</option>
                    </select>
                    {validationErrors.preferredCountry && (
                      <p className="text-[10px] text-red-500 font-semibold">{validationErrors.preferredCountry}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Course Interested */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Course Interested *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. MS in Computer Science"
                      value={courseInterest}
                      onChange={(e) => setCourseInterest(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.course ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    />
                    {validationErrors.course && (
                      <p className="text-[10px] text-red-500 font-semibold">{validationErrors.course}</p>
                    )}
                  </div>

                  {/* Intake */}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-primary">Intake *</label>
                    <select 
                      value={intake}
                      onChange={(e) => setIntake(e.target.value)}
                      className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.intake ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                    >
                      <option value="Fall 2026">Fall 2026</option>
                      <option value="Spring 2026">Spring 2026</option>
                      <option value="Summer 2026">Summer 2026</option>
                      <option value="Fall 2027">Fall 2027</option>
                    </select>
                    {validationErrors.intake && (
                      <p className="text-[10px] text-red-500 font-semibold">{validationErrors.intake}</p>
                    )}
                  </div>
                </div>

                {/* Qualification */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">Current Qualification *</label>
                  <select 
                    value={qualification}
                    onChange={(e) => setQualification(e.target.value)}
                    className={`w-full h-10 px-3 text-sm rounded-xl border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary ${validationErrors.qualification ? "border-red-500 focus:ring-red-500" : "border-border"}`}
                  >
                    <option value="High School">High School</option>
                    <option value="Bachelor's Degree">Bachelor's Degree</option>
                    <option value="Master's Degree">Master's Degree</option>
                    <option value="Other">Other</option>
                  </select>
                  {validationErrors.qualification && (
                    <p className="text-[10px] text-red-500 font-semibold">{validationErrors.qualification}</p>
                  )}
                </div>

                {/* Message */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-primary">Message (Optional)</label>
                  <textarea 
                    rows={3}
                    placeholder="Describe your queries or background details..."
                    value={leadMessage}
                    onChange={(e) => setLeadMessage(e.target.value)}
                    className="w-full p-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={submittingLead}
                  className="w-full h-11 bg-primary hover:bg-primary-light text-white font-bold rounded-xl shadow-md mt-2 flex items-center justify-center gap-1.5"
                >
                  {submittingLead ? "Requesting Call..." : "Schedule Counseling"}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
