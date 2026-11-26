"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { GraduationCap, BookOpen, Users } from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } }
};

const STATS = [
  { icon: Users, value: "10,000+", label: "Students Guided" },
  { icon: GraduationCap, value: "500+", label: "Colleges Listed" },
  { icon: BookOpen, value: "50+", label: "Courses Available" },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-black py-16 md:py-24 lg:py-32">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />

        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-primary/20 rounded-full blur-[120px] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/15 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-purple-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDuration: '6s', animationDelay: '2s' }} />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.8)_100%)] z-[5]" />
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="absolute h-[1px] w-full bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"
            style={{
              top: `${(i + 1) * 12.5}%`,
              animation: `moveLine 8s linear infinite`,
              animationDelay: `${i * 1}s`
            }}
          />
        ))}
        {[...Array(6)].map((_, i) => (
          <div
            key={`v-${i}`}
            className="absolute w-[1px] h-full bg-gradient-to-b from-transparent via-cyan-500/15 to-transparent"
            style={{
              left: `${(i + 1) * 16.67}%`,
              animation: `moveLineV 12s linear infinite`,
              animationDelay: `${i * 2}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-20 container mx-auto px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="relative"
          >
            <motion.span
              variants={fadeUp}
              className="mb-4 md:mb-6 inline-block rounded-full bg-primary-500/20 px-4 py-2 text-sm md:text-base font-semibold text-primary-300 border border-primary-500/30"
            >
              Your Future Starts Here
            </motion.span>

            <motion.h1
              variants={fadeUp}
              className="text-3xl md:text-5xl lg:text-6xl font-bold leading-tight text-white tracking-tight"
            >
              Find the Right <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-cyan-400 to-blue-400">College & Course</span> for Your Future
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-4 md:mt-6 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed"
            >
              Explore top colleges, compare courses, and apply easily with expert guidance from India&apos;s trusted education platform.
            </motion.p>

            <motion.div
              variants={fadeUp}
              className="mt-8 md:mt-10 flex flex-wrap justify-center gap-3 md:gap-4"
            >
              <Link href="/colleges">
                <Button size="lg" className="px-6 md:px-8 bg-primary-500 hover:bg-primary text-base md:text-lg">
                  Explore Colleges
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="border-primary-300 text-white hover:bg-primary-light text-base md:text-lg">
                  Get Free Counseling
                </Button>
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-12 md:mt-16 flex flex-wrap justify-center gap-6 md:gap-8"
            >
              {STATS.map((stat) => (
                <div key={stat.label} className="flex items-center gap-3">
                  <div className="flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-xl bg-primary-500/20 border border-primary-500/30">
                    <stat.icon className="h-5 w-5 md:h-6 md:w-6 text-primary-400" />
                  </div>
                  <div className="text-left">
                    <p className="text-xl md:text-2xl font-bold text-white">{stat.value}</p>
                    <p className="text-xs md:text-sm text-muted-foreground">{stat.label}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes moveLine {
          0% { transform: translateX(-100%); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateX(100%); opacity: 0; }
        }
        @keyframes moveLineV {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translateY(100%); opacity: 0; }
        }
      `}</style>
    </section>
  );
}
