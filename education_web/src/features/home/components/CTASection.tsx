import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { Phone, MessageCircle, ArrowRight } from "lucide-react";

export function CTASection() {
  return (
    <section className="relative overflow-hidden bg-primary-topbar py-14 md:py-18 lg:py-24">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(59,130,246,0.08),transparent)] pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-60 pointer-events-none" />

      <div className="relative container mx-auto px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="mb-4 md:mb-5 text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-white">
            Still Confused? Let Experts Guide You
          </h2>
          <p className="mb-8 md:mb-10 text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Get personalized guidance from our education experts. We&apos;ll help you find the perfect college and course based on your goals and preferences.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-5">
            <Link href="/contact">
              <Button size="lg" className="h-12 md:h-14 px-7 md:px-9 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold text-base md:text-lg rounded-full hover:shadow-xl hover:shadow-purple-500/20 transition-all duration-300">
                <MessageCircle className="h-5 w-5 mr-2" />
                Get Free Counseling
              </Button>
            </Link>
            <Link href="/colleges">
              <Button
                size="lg"
                variant="outline"
                className="h-12 md:h-14 px-7 md:px-9 border-primary-light text-muted-foreground hover:bg-primary-light font-semibold text-base md:text-lg rounded-full transition-all duration-300"
              >
                Browse Colleges
                <ArrowRight className="h-5 w-5 ml-2" />
              </Button>
            </Link>
          </div>

          <div className="mt-10 md:mt-12 flex flex-wrap items-center justify-center gap-6 md:gap-10 text-muted-foreground">
            <div className="flex items-center gap-3">
              <Phone className="h-5 w-5 text-primary-400" />
              <span className="text-base">
                Call us:{" "}
                <a 
                  href="tel:+919690011122" 
                  className="text-primary-400 font-medium hover:underline hover:text-primary-300 transition-colors"
                >
                  +91 9690011122
                </a>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <MessageCircle className="h-5 w-5 text-purple-400" />
              <span className="text-base">
                WhatsApp:{" "}
                <a 
                  href="https://wa.me/919690011122" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-purple-400 font-medium hover:underline hover:text-purple-300 transition-colors"
                >
                  +91 9690011122
                </a>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
