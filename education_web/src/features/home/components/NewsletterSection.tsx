"use client";

import { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import apiClient from "@/services/apiClient";

export function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubmitting(true);
    try {
      await apiClient.post("/public/leads", {
        name: "Newsletter Subscriber",
        email: email,
        phone: "0000000000",
        source: "website",
        message: "Subscribed to newsletter via homepage."
      });
      alert("Thank you! You have subscribed to our newsletter.");
      setEmail("");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to subscribe. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="py-16 px-6 bg-gradient-to-r from-primary-topbar to-primary relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-10 left-10 w-32 h-32 bg-background rounded-full blur-3xl" />
        <div className="absolute bottom-10 right-10 w-40 h-40 bg-primary-400 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto relative">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Left Side - Content */}
          <div className="flex-1 text-center md:text-left">
            <div className="w-14 h-14 bg-background/10 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-6 mx-auto md:mx-0">
              <Mail className="w-7 h-7 text-accent" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-3">
              Stay Updated with Latest News
            </h2>
            <p className="text-white/70 text-lg max-w-md">
              Subscribe to our newsletter and never miss important updates on exams, college admissions, and career opportunities.
            </p>
          </div>

          {/* Right Side - Form */}
          <div className="w-full md:w-auto px-4 md:px-0">
            <div className="bg-background/10 backdrop-blur-md rounded-2xl p-4 md:p-6 border border-white/20">
              <form onSubmit={handleSubscribe} className="flex flex-col md:flex-row gap-3">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  required
                  className="w-full md:flex-1 h-12 px-4 rounded-xl bg-background/90 text-foreground placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-orange-400 text-sm"
                />
                <button 
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full md:w-auto h-12 px-4 md:px-6 bg-accent text-white font-semibold rounded-xl hover:bg-accent-hover transition-colors flex items-center justify-center md:justify-start gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? "Subscribing..." : "Subscribe"}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
              <p className="text-muted-foreground text-xs mt-3 text-center">
                We respect your privacy. Unsubscribe at any time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

