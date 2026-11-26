"use client";

import { useState } from "react";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/lib/utils";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "How do I apply to colleges through this portal?",
    answer: "You can browse colleges, view details, and click the 'Apply Now' button on any college page. Fill in your details and our team will guide you through the admission process."
  },
  {
    question: "What information is available for each college?",
    answer: "We provide comprehensive information including courses offered, fee structure, placement records, ratings, facilities, admission requirements, and student reviews."
  },
  {
    question: "Are the college ratings and reviews verified?",
    answer: "Yes, all reviews are from verified students who have taken admission through our platform. We ensure authenticity by verifying student enrollment."
  },
  {
    question: "Do you provide career counseling services?",
    answer: "Yes! We offer free career counseling sessions where our experts help you choose the right course and college based on your interests, budget, and career goals."
  },
  {
    question: "What is the comparison feature?",
    answer: "Our compare feature allows you to compare up to 3 colleges side-by-side on parameters like fees, rating, placement, courses, and facilities."
  },
  {
    question: "Is there any charge for using this portal?",
    answer: "No, our platform is completely free for students. We partner with colleges who support our services, allowing us to keep the platform free."
  },
  {
    question: "How do I get admission guidance?",
    answer: "You can fill out the contact form or call our helpline. Our counselors will reach out within 24 hours to provide personalized guidance."
  },
  {
    question: "Can I trust the placement data shown?",
    answer: "We source placement data directly from colleges and verify it with annual reports. However, we recommend checking with the college for latest placement statistics."
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="bg-background py-12 md:py-16">
      <div className="container mx-auto px-6">
        <SectionHeader
          title="Frequently Asked Questions"
          subtitle="Got Questions?"
          className="mb-8 md:mb-12"
        />

        <div className="mx-auto max-w-3xl space-y-3 md:space-y-4">
          {FAQS.map((faq, index) => (
            <div
              key={index}
              className="rounded-xl border border-border bg-background overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="flex w-full items-center justify-between p-4 md:p-5 text-left"
              >
                <span className={cn(
                  "font-medium transition-colors text-base md:text-lg",
                  openIndex === index ? "text-accent" : "text-foreground"
                )}>
                  {faq.question}
                </span>
                <ChevronDown className={cn(
                  "h-5 w-5 text-muted-foreground transition-transform duration-300",
                  openIndex === index && "rotate-180"
                )} />
              </button>
              <div className={cn(
                "overflow-hidden transition-all duration-300",
                openIndex === index ? "max-h-40" : "max-h-0"
              )}>
                <p className="px-5 pb-5 text-muted-foreground text-sm md:text-base">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
