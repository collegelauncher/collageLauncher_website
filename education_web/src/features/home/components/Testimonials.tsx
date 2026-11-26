"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { motion, AnimatePresence } from "framer-motion";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";

const TESTIMONIALS = [
  {
    id: 1,
    name: "Priya Sharma",
    role: "Engineering Student",
    image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    rating: 5,
    text: "This platform made my admission process so easy. I applied to 3 colleges in one go! The expert guidance helped me choose the right institute.",
  },
  {
    id: 2,
    name: "Amit Kumar",
    role: "Parent",
    image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop",
    rating: 5,
    text: "As a parent, I wanted the best for my daughter. This portal provided comprehensive details about all top colleges in India.",
  },
  {
    id: 3,
    name: "Sneha Reddy",
    role: "MBA Student",
    image: "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=100&h=100&fit=crop",
    rating: 5,
    text: "The college comparison feature is amazing!",
  },
  {
    id: 4,
    name: "Rahul Verma",
    role: "Working Professional",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    rating: 5,
    text: "Great platform for career guidance.",
  },
  {
    id: 5,
    name: "Anjali Patel",
    role: "Medical Student",
    image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop",
    rating: 5,
    text: "Got into my dream medical college!",
  },
  {
    id: 6,
    name: "Vikram Singh",
    role: "BTech Student",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop",
    rating: 4,
    text: "The application process was seamless.",
  },
];

export function Testimonials() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [itemsPerPage, setItemsPerPage] = useState(4);

  // ✅ Responsive items per page
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setItemsPerPage(1); // mobile
      } else if (window.innerWidth < 1024) {
        setItemsPerPage(2); // tablet
      } else {
        setItemsPerPage(4); // desktop
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const totalSlides = Math.ceil(TESTIMONIALS.length / itemsPerPage);

  // ✅ Auto slide
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % totalSlides);
    }, 5000);

    return () => clearInterval(timer);
  }, [totalSlides]);

  const next = () => setCurrentIndex((prev) => (prev + 1) % totalSlides);
  const prev = () => setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);

  const currentReviews = TESTIMONIALS.slice(
    currentIndex * itemsPerPage,
    currentIndex * itemsPerPage + itemsPerPage
  );

  return (
    <section className="bg-secondary py-12 md:py-16 overflow-hidden">
      <div className="container mx-auto px-6">
        <SectionHeader
          title="What Our Students Say"
          subtitle="Success Stories"
          className="mb-8 md:mb-12"
        />

        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
                {currentReviews.map((testimonial) => (
                  <div
                    key={testimonial.id}
                    className="group bg-background rounded-xl border border-border p-5 md:p-6 hover:shadow-md transition"
                  >
                    <Quote className="absolute top-4 right-4 h-6 w-6 text-primary-100" />

                    <div className="flex gap-1 mb-3">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>

                    <p className="text-muted-foreground mb-4 text-sm leading-relaxed">
                      "{testimonial.text}"
                    </p>

                    <div className="flex items-center gap-3 pt-4 border-t">
                      <div className="h-10 w-10 rounded-full overflow-hidden">
                        <Image
                          src={testimonial.image}
                          alt={testimonial.name}
                          width={40}
                          height={40}
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{testimonial.name}</p>
                        <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Buttons */}
          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 hidden md:flex w-10 h-10 bg-background border rounded-full items-center justify-center shadow"
          >
            <ChevronLeft />
          </button>

          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 hidden md:flex w-10 h-10 bg-background border rounded-full items-center justify-center shadow"
          >
            <ChevronRight />
          </button>

          {/* Dots */}
          <div className="flex justify-center gap-2 mt-6">
            {[...Array(totalSlides)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-2 rounded-full ${i === currentIndex ? "w-6 bg-primary" : "w-2 bg-border"
                  }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
