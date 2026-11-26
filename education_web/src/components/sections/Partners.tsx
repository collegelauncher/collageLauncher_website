import { Button } from "@/components/ui/Button";
import { ArrowRight } from "lucide-react";

const PARTNERS = ["Logitech", "Monday", "Invision", "Yahoo", "Walmart"];

export function Partners() {
  return (
    <section className="border-y border-border bg-secondary py-12 md:py-16">
      <div className="container mx-auto px-6">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-xl md:text-2xl font-bold text-foreground">Learn with Our Partners</h2>
        </div>

        <div className="mb-8 md:mb-10 flex flex-wrap items-center justify-center gap-6 md:gap-10">
          {PARTNERS.map((partner) => (
            <div
              key={partner}
              className="text-base md:text-lg font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              {partner}
            </div>
          ))}
        </div>

        <div className="text-center">
          <Button variant="ghost" className="group">
            Explore
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Button>
        </div>
      </div>
    </section>
  );
}
