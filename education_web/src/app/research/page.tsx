"use client";

import { useState, useMemo } from "react";
import { PageHeader } from "@/components/shared/PageHeader";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { useColleges } from "@/features/colleges/hooks/useColleges";
import { useForm } from "react-hook-form";
import Link from "next/link";
import { GraduationCap, Award, Compass, Send, CheckCircle2, ChevronRight, FlaskConical } from "lucide-react";
import { collegeService } from "@/services/college.service";

interface ResearchFormInput {
  name: string;
  email: string;
  phone: string;
  areaOfInterest: string;
  message: string;
}

export default function ResearchPage() {
  const { colleges, isLoading } = useColleges();
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ResearchFormInput>();

  const onSubmit = async (data: ResearchFormInput) => {
    setSubmitting(true);
    try {
      await collegeService.createLead({
        name: data.name,
        email: data.email,
        phone: data.phone,
        source: "website",
        courseInterest: data.areaOfInterest,
        message: data.message
      });
      setSubmitted(true);
      reset();
    } catch (error) {
      console.error("Failed to submit query", error);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter top research colleges
  const researchColleges = useMemo(() => {
    return colleges
      .filter(c => c.category === "Science" || c.category === "Engineering" || c.ranking <= 20)
      .slice(0, 4);
  }, [colleges]);

  const researchAreas = [
    {
      title: "Artificial Intelligence & Robotics",
      desc: "Machine learning, neural networks, computer vision, autonomous systems, and human-robot interaction.",
      icon: FlaskConical,
      color: "from-blue-50 to-indigo-50 border-blue-100 text-indigo-600"
    },
    {
      title: "Quantum Computing & Photonics",
      desc: "Quantum algorithms, quantum cryptography, quantum communications, and optical devices.",
      icon: Award,
      color: "from-purple-50 to-pink-50 border-purple-100 text-purple-600"
    },
    {
      title: "Biotechnology & Bioinformatics",
      desc: "Gene editing (CRISPR), genomic analysis, drug design, molecular modeling, and vaccine development.",
      icon: Compass,
      color: "from-emerald-50 to-teal-50 border-emerald-100 text-emerald-600"
    },
    {
      title: "Renewable Energy & Materials Science",
      desc: "Next-gen solar cells, advanced battery tech, green hydrogen, and eco-friendly nano-materials.",
      icon: GraduationCap,
      color: "from-amber-50 to-orange-50 border-amber-100 text-amber-600"
    }
  ];

  const nationalFellowships = [
    {
      name: "PMRF (Prime Minister's Research Fellowship)",
      details: "Offered to meritorious students for PhD at IISc, IITs, IISERs, and top Central Universities. Stalls with direct entry or lateral entry, with stipends from ₹70,000 to ₹80,000 per month plus ₹2 Lakh annual research grant.",
      eligibility: "GATE Score >= 650 or CGPA >= 8.0 from IITs/NITs/IISERs",
      type: "National Fellowship"
    },
    {
      name: "CSIR-UGC NET JRF",
      details: "Provides funding for junior research fellows in science and humanities across Indian universities. Monthly stipend of ₹37,000 + HRA, extending to ₹42,000 + HRA as Senior Research Fellow (SRF).",
      eligibility: "Cleared CSIR-UGC National Eligibility Test JRF cut-off",
      type: "National Eligibility"
    },
    {
      name: "Fulbright-Nehru Doctoral Research Fellowships",
      details: "Fully-funded fellowships for Indian scholars to conduct research at US universities for 6 to 9 months. Covers airfare, monthly stipend, accident and sickness coverage, and settling allowances.",
      eligibility: "Registered for PhD at an Indian institution, high merit",
      type: "International Study"
    },
    {
      name: "DAAD Germany PhD Grants",
      details: "Fully funded research grants for doctoral studies in Germany. Provides monthly stipends, health/accident insurance, travel allowances, and language training courses.",
      eligibility: "Master's degree, excellent academic record, English/German proficiency",
      type: "International Research"
    }
  ];

  return (
    <div className="bg-secondary/35 min-h-screen text-foreground">
      <PageHeader
        title="Research Opportunities"
        subtitle="Explore funded research programs, lab internships, and PhD fellowship guidelines"
        breadcrumbs={[{ label: "Colleges", href: "/colleges" }, { label: "Research Opportunities" }]}
      />

      <Container className="py-12 lg:py-16 space-y-16">
        
        {/* HERO INTRO SECTION */}
        <section className="grid md:grid-cols-2 gap-8 items-center bg-background border border-border rounded-3xl p-8 lg:p-12 shadow-soft relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(59,130,246,0.04),transparent)] pointer-events-none" />
          <div className="space-y-5 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/5 border border-primary/20 text-primary text-xs font-semibold">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              Innovation & Discovery
            </div>
            <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-primary">
              Shape the Future with Academic Excellence
            </h2>
            <p className="text-muted-foreground text-sm lg:text-base leading-relaxed">
              We connect ambitious minds with prestigious research centers, high-impact laboratories, and generous fellowship grants. Discover a research track tailored to your specialized interests and get mentored by world-renowned guides.
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <div className="flex items-center gap-2 bg-secondary/80 px-4 py-2 rounded-xl border border-border">
                <span className="text-emerald-600 text-xl font-bold">500+</span>
                <span className="text-xs text-muted-foreground">Funded Projects</span>
              </div>
              <div className="flex items-center gap-2 bg-secondary/80 px-4 py-2 rounded-xl border border-border">
                <span className="text-indigo-600 text-xl font-bold">80+</span>
                <span className="text-xs text-muted-foreground">Partner Labs</span>
              </div>
            </div>
          </div>
          <div className="relative group">
            <div className="absolute inset-0 bg-gradient-to-r from-primary to-accent opacity-10 blur-2xl rounded-3xl group-hover:opacity-15 transition-opacity" />
            <img 
              src="https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80" 
              alt="Research Laboratory"
              className="relative rounded-2xl border border-border w-full object-cover aspect-[4/3] shadow-lg"
            />
          </div>
        </section>

        {/* FEATURED AREAS OF RESEARCH */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-primary px-3 py-1 rounded-full bg-primary/5 border border-primary/20">
              Research Themes
            </span>
            <h2 className="text-3xl font-bold text-primary">Active Research Clusters</h2>
            <p className="text-muted-foreground text-sm">
              Discover cutting-edge research opportunities across dynamic disciplines leading global industrial trends.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {researchAreas.map((area, idx) => {
              const Icon = area.icon;
              return (
                <div 
                  key={idx} 
                  className="bg-background border border-border rounded-2xl p-6 flex flex-col justify-between hover:border-primary/20 hover:shadow-soft transition-all hover:-translate-y-1 shadow-sm group"
                >
                  <div className="space-y-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${area.color} border flex items-center justify-center`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-lg text-primary group-hover:text-accent transition-colors">{area.title}</h3>
                    <p className="text-muted-foreground text-xs leading-relaxed">{area.desc}</p>
                  </div>
                  <div className="pt-4 flex items-center text-primary text-xs font-semibold group-hover:gap-1.5 transition-all">
                    <span>Explore opportunities</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* REAL FELLOWSHIPS SECTION */}
        <section className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-primary px-3 py-1 rounded-full bg-primary/5 border border-primary/20">
              Funding & Fellowships
            </span>
            <h2 className="text-3xl font-bold text-primary">Premier Research Fellowships</h2>
            <p className="text-muted-foreground text-sm">
              Explore fully-funded doctoral and postdoctoral fellowships providing monthly stipends and project contingencies.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {nationalFellowships.map((fellowship, idx) => (
              <div 
                key={idx} 
                className="bg-background border border-border rounded-2xl p-6 hover:shadow-soft transition-all duration-300 relative group border-t-4 border-t-primary/20 hover:border-t-primary flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] bg-primary/5 text-primary border border-primary/10 rounded-full px-2.5 py-0.5 font-bold uppercase tracking-wider">
                      {fellowship.type}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-base text-primary group-hover:text-accent transition-colors">
                    {fellowship.name}
                  </h3>
                  <p className="text-muted-foreground text-xs leading-relaxed">
                    {fellowship.details}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-border flex justify-between items-center">
                  <span className="text-[11px] text-muted-foreground font-medium">
                    Criteria: <strong className="text-foreground">{fellowship.eligibility}</strong>
                  </span>
                  <Link 
                    href={`/contact?course=research&message=Hi, I want to consult regarding eligibility requirements for the ${encodeURIComponent(fellowship.name)}.`}
                    className="text-xs text-primary font-bold hover:underline flex items-center gap-0.5 flex-shrink-0 ml-2"
                  >
                    Details
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* TOP RESEARCH UNIVERSITIES */}
        <section className="space-y-8">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-primary">Premier Research Institutions</h2>
              <p className="text-muted-foreground text-sm">Top ranked universities with state-of-the-art laboratory facilities</p>
            </div>
            <Link href="/colleges?category=engineering">
              <Button variant="outline" size="sm" className="hidden sm:flex border-border text-primary hover:bg-secondary">
                View All Colleges
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary" />
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {researchColleges.map((college) => (
                <div 
                  key={college.id} 
                  className="group bg-background border border-border rounded-2xl overflow-hidden hover:border-primary/20 hover:shadow-soft transition-all flex flex-col h-full"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img 
                      src={college.image} 
                      alt={college.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute left-3 top-3">
                      <span className="rounded-full bg-primary px-2.5 py-1 text-[10px] font-bold text-white uppercase tracking-wider">
                        Rank #{college.ranking}
                      </span>
                    </div>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <span className="text-[10px] text-primary font-bold uppercase tracking-wider">{college.category}</span>
                      <h3 className="font-bold text-base line-clamp-1 mt-1 text-primary group-hover:text-accent transition-colors">
                        {college.name}
                      </h3>
                      <p className="text-muted-foreground text-xs line-clamp-2 mt-1 leading-relaxed">
                        {college.description || college.shortDescription}
                      </p>
                    </div>
                    <Link href={`/colleges/${college.slug}`}>
                      <Button variant="outline" className="w-full text-xs border-border text-primary hover:bg-secondary">
                        View Research Profile
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* QUERY FORM & FELLOWSHIPS */}
        <section className="grid lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-5 space-y-6 flex flex-col justify-center">
            <span className="text-xs font-bold uppercase tracking-wider text-primary px-3 py-1 rounded-full bg-primary/5 border border-primary/20 self-start">
              Consultation
            </span>
            <h2 className="text-2xl lg:text-3xl font-bold text-primary">Request Fellowship Consultation</h2>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Confused about where to apply or how to secure a fully-funded PhD or postdoctoral fellowship? Submit your profile details and research areas of interest.
            </p>
            <div className="space-y-3.5">
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-muted-foreground text-xs"><strong className="text-foreground">Lab Internships:</strong> Connect with sponsored research project managers.</p>
              </div>
              <div className="flex gap-3">
                <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                </div>
                <p className="text-muted-foreground text-xs"><strong className="text-foreground">Inquiry Routing:</strong> Handled by academic coordinators of partner universities.</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-background border border-border rounded-3xl p-6 lg:p-8 shadow-soft">
            {submitted ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-2xl border border-emerald-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-primary">Query Submitted Successfully</h3>
                <p className="text-muted-foreground text-sm max-w-sm mx-auto">
                  Thank you! An academic coordinator will review your profile and reach out shortly to guide you.
                </p>
                <Button 
                  onClick={() => setSubmitted(false)}
                  className="mt-4"
                  variant="outline"
                >
                  Submit Another Query
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Your Name *</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      {...register("name", { required: "Name is required" })}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                    />
                    {errors.name && <span className="text-[10px] text-red-500 font-semibold">{errors.name.message}</span>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Email Address *</label>
                    <input 
                      type="email" 
                      placeholder="e.g. john@example.com"
                      {...register("email", { required: "Email is required" })}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                    />
                    {errors.email && <span className="text-[10px] text-red-500 font-semibold">{errors.email.message}</span>}
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Contact Number *</label>
                    <input 
                      type="tel" 
                      placeholder="e.g. +91 9999999999"
                      {...register("phone", { required: "Phone is required" })}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                    />
                    {errors.phone && <span className="text-[10px] text-red-500 font-semibold">{errors.phone.message}</span>}
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-foreground">Area of Interest *</label>
                    <select 
                      {...register("areaOfInterest", { required: "Area of Interest is required" })}
                      className="w-full h-10 px-3 text-sm rounded-xl border border-border bg-white text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">Select Domain</option>
                      <option value="AI & Machine Learning">AI & Machine Learning</option>
                      <option value="Quantum & Photonics">Quantum & Photonics</option>
                      <option value="Biotechnology">Biotechnology</option>
                      <option value="Energy & Material Science">Energy & Material Science</option>
                      <option value="Other">Other Discipline</option>
                    </select>
                    {errors.areaOfInterest && <span className="text-[10px] text-red-500 font-semibold">{errors.areaOfInterest.message}</span>}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Research Background / Proposal Summary</label>
                  <textarea 
                    rows={4}
                    placeholder="Briefly describe your research goals, publications, or queries..."
                    {...register("message")}
                    className="w-full p-3 text-sm rounded-xl border border-border bg-white text-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-transparent resize-none"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={submitting}
                  className="w-full h-11 bg-primary hover:bg-primary-light text-white font-semibold flex items-center justify-center gap-2 rounded-xl transition-all"
                >
                  {submitting ? "Submitting Request..." : <><Send className="w-4 h-4" /> Submit Query</>}
                </Button>
              </form>
            )}
          </div>
        </section>

      </Container>
    </div>
  );
}
