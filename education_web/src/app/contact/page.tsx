"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { FormField } from "@/components/ui/FormField";
import { Textarea } from "@/components/ui/Textarea";
import { InfoCard } from "@/components/ui/InfoCard";
import { PageHeader } from "@/components/common";
import Link from "next/link";
import {
  Phone, Mail, MessageCircle, Send, Clock,
  BookOpen, MessageSquare, Facebook, Twitter,
  Instagram, Linkedin, HelpCircle,
} from "lucide-react";
import { contactSchema } from "@/lib/schemas";
import apiClient from "@/services/apiClient";
import { useToast } from "@/components/ui/Toast";
import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";

const CONTACT_ITEMS = [
  { icon: Phone,          label: "Phone",        value: "+91 9690011122",              iconBg: "bg-primary-500", href: "tel:+919690011122" },
  { icon: MessageCircle,  label: "WhatsApp",     value: "+91 9690011122",              iconBg: "bg-green-500",   href: "https://wa.me/919690011122?text=Hello%20CollegeLauncher" },
  { icon: Mail,           label: "Email",        value: "contact@collegelauncher.in",  iconBg: "bg-red-500",     href: "mailto:contact@collegelauncher.in" },
  { icon: Clock,          label: "Availability", value: "Mon–Sat, 9AM–8PM",           iconBg: "bg-accent" },
];

const FAQS = [
  {
    question: "How do I apply to a college through CollegeLauncher?",
    answer: "Create an account, browse colleges, and click 'Apply' on your chosen institution. Our step-by-step guide will walk you through.",
  },
  {
    question: "Is the counseling service free?",
    answer: "Yes! Our basic counseling services are completely free. We also offer premium packages for personalized guidance.",
  },
  {
    question: "How long does it take to get a response?",
    answer: "We respond to all inquiries within 24 hours. For urgent queries, use our WhatsApp support for instant assistance.",
  },
  {
    question: "Do you help with scholarship applications?",
    answer: "Absolutely! Our counselors can guide you through scholarship applications, document preparation, and interview preparation.",
  },
];

const SOCIAL_LINKS = [
  { icon: Facebook,  label: "Facebook",  href: "https://www.facebook.com/collegelauncher/" },
  { icon: Twitter,   label: "Twitter",   href: "https://twitter.com/" },
  { icon: Instagram, label: "Instagram", href: "https://www.instagram.com/collegelaunchers/" },
  { icon: Linkedin,  label: "LinkedIn",  href: "https://www.linkedin.com/" },
];

const COURSE_OPTIONS = [
  { label: "Engineering", value: "engineering" },
  { label: "Medical", value: "medical" },
  { label: "Management", value: "management" },
  { label: "Science", value: "science" },
  { label: "Commerce", value: "commerce" },
  { label: "Arts & Humanities", value: "arts & humanities" },
  { label: "Law", value: "law" },
  { label: "Study Abroad", value: "study abroad" },
  { label: "IELTS Preparation", value: "ielts preparation" },
  { label: "Scholarship Guidance", value: "scholarship guidance" },
  { label: "Visa Guidance", value: "visa guidance" },
  { label: "Other", value: "other" },
];

function ContactFormContent() {
  const { showToast } = useToast();
  const searchParams = useSearchParams();
  const courseParam = searchParams.get("course") || "";
  const messageParam = searchParams.get("message") || "";

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    setValue,
  } = useForm({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", phone: "", course: "", message: "" },
  });

  useEffect(() => {
    if (courseParam) {
      setValue("course", courseParam.toLowerCase());
    }
    if (messageParam) {
      setValue("message", messageParam);
    }
  }, [courseParam, messageParam, setValue]);

  const onSubmit = async (data: any) => {
    try {
      const subjectText = data.course
        ? `Contact Inquiry: Course Interest - ${data.course}`
        : "Contact Us Form Submission";

      await apiClient.post("/public/query", {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: subjectText,
        message: data.message || "No message provided",
        category: "other"
      });
      showToast("Thank you! Your message has been sent to our support team.", "success");
      reset();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to send message. Please try again.", "error");
    }
  };

  return (
    <>
      <PageHeader
        title="Get In Touch"
        subtitle="Have questions? We're here to help you find your dream college!"
        breadcrumbs={[{ label: "Contact" }]}
      />

      {/* CONTACT INFO BANNER */}
      <section className="py-8 bg-background border-b border-border">
        <Container>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONTACT_ITEMS.map((item) => (
              <InfoCard key={item.label} {...item} />
            ))}
          </div>
        </Container>
      </section>

      {/* MAIN CONTACT SECTION */}
      <section className="py-16 bg-secondary">
        <Container>
          <div className="grid lg:grid-cols-2 gap-12">
            {/* FORM */}
            <div className="bg-background rounded-3xl shadow-soft-lg border border-border p-8 md:p-10 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary via-accent to-primary-light rounded-t-3xl" />
              <h2 className="text-2xl font-bold text-foreground mb-2">Send us a Message</h2>
              <p className="text-muted-foreground text-sm mb-8">
                Fill out the form below and our counseling team will reach out within 24 hours.
              </p>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    label="Full Name"
                    required
                    placeholder="John Doe"
                    {...register("name")}
                    error={errors.name?.message}
                  />
                  <FormField
                    label="Email Address"
                    type="email"
                    required
                    placeholder="john@example.com"
                    {...register("email")}
                    error={errors.email?.message}
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <FormField
                    label="Phone Number"
                    type="tel"
                    required
                    placeholder="+91 9690011122"
                    icon={<Phone className="h-4 w-4" />}
                    {...register("phone")}
                    error={errors.phone?.message}
                  />
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-foreground">
                      Interested Course
                    </label>
                    <div className="relative">
                      <BookOpen className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <select
                        {...register("course")}
                        className="flex h-11 w-full rounded-xl border-2 border-input bg-background pl-10 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all appearance-none cursor-pointer"
                      >
                        <option value="">Select a Course</option>
                        {COURSE_OPTIONS.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <Textarea
                  label="Your Message"
                  placeholder="Tell us about your education goals, preferred location, budget…"
                  rows={5}
                  {...register("message")}
                />

                <Button type="submit" size="lg" variant="accent" className="w-full" loading={isSubmitting}>
                  <Send className="h-4 w-4" />
                  Send Message
                </Button>

                <p className="text-xs text-muted-foreground text-center">
                  By submitting, you agree to our privacy policy. We never share your information.
                </p>
              </form>
            </div>

            {/* RIGHT */}
            <div className="space-y-6">
              {/* MAP */}
              <div className="relative rounded-2xl overflow-hidden border border-border h-72 shadow-soft">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d220409.6832235383!2d77.85232418505264!3d30.325325143216006!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390929c356c888af%3A0x4c3562c032518799!2sDehradun%2C%20Uttarakhand!5e0!3m2!1sen!2sin!4v1779340134363!5m2!1sen!2sin"
                  width="100%" height="100%" style={{ border: 0 }}
                  allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full"
                />
              </div>

              {/* EMAIL CARDS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "General Enquiry", email: "contact@collegelauncher.in" },
                  { label: "Support & Help",  email: "hello@collegelauncher.in" },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={`mailto:${item.email}`}
                    className="group flex items-center gap-3 p-4 rounded-xl bg-secondary hover:bg-background hover:shadow-soft transition-all border border-border hover:border-accent/30"
                  >
                    <div className="bg-red-500 p-2.5 rounded-lg text-white shadow-soft group-hover:scale-110 transition-transform shrink-0">
                      <Mail className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground uppercase tracking-wide">{item.label}</p>
                      <p className="font-semibold text-foreground text-sm truncate">{item.email}</p>
                    </div>
                  </Link>
                ))}
              </div>

              {/* SOCIAL */}
              <div className="bg-gradient-to-br from-primary to-primary-light rounded-2xl p-6 text-white">
                <h3 className="text-lg font-bold mb-2">Connect With Us</h3>
                <p className="text-white/70 text-sm mb-5">
                  Follow us for latest college updates and career tips.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {SOCIAL_LINKS.map(({ icon: Icon, label, href }) => (
                    <Link
                      key={label}
                      href={href}
                      aria-label={label}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center h-11 rounded-xl bg-background/10 hover:bg-background/20 transition-all"
                    >
                      <Icon className="h-5 w-5" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-background">
        <Container>
          <div className="max-w-3xl mx-auto">
            <SectionHeader
              title="Frequently Asked Questions"
              subtitle="Got questions? We've got answers"
              className="mb-12 text-center"
            />
            <div className="space-y-3">
              {FAQS.map((faq) => (
                <details
                  key={faq.question}
                  className="group rounded-2xl bg-secondary hover:bg-background border border-border hover:border-primary/20 hover:shadow-soft transition-all"
                >
                  <summary className="flex items-center justify-between cursor-pointer p-5 gap-4">
                    <h3 className="font-semibold text-foreground text-sm">{faq.question}</h3>
                    <HelpCircle className="h-5 w-5 text-accent shrink-0 group-open:rotate-180 transition-transform" />
                  </summary>
                  <div className="px-5 pb-5">
                    <div className="h-px bg-border mb-3" />
                    <p className="text-muted-foreground text-sm leading-relaxed">{faq.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-primary-topbar to-primary py-16 text-white">
        <Container>
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="mb-3 text-3xl font-bold">Need Immediate Assistance?</h2>
            <p className="mb-8 text-white/80 leading-relaxed">
              Our expert counselors are available to guide you. Get a free consultation call today!
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a href="tel:+919690011122">
                <Button size="lg" variant="white">
                  <Phone className="h-4 w-4" />
                  Call Now
                </Button>
              </a>
              <a href="https://wa.me/919690011122" target="_blank" rel="noopener noreferrer">
                <Button size="lg" className="border-2 border-white/40 text-white bg-background/10 hover:bg-background/20">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp Chat
                </Button>
              </a>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-secondary py-16">
        <div className="animate-spin rounded-full h-10 w-10 border-[3px] border-border border-t-primary" />
      </div>
    }>
      <ContactFormContent />
    </Suspense>
  );
}
