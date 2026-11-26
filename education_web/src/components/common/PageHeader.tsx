"use client";

import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
}

export function PageHeader({ title, subtitle, breadcrumbs }: PageHeaderProps) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-black py-12 lg:py-16">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_70%,transparent_100%)] opacity-20" />

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent z-10" />

        <div className="absolute top-0 left-1/4 w-[400px] h-[400px] bg-primary/20 rounded-full blur-[100px] animate-pulse" style={{ animationDuration: '4s' }} />
        <div className="absolute bottom-0 right-1/4 w-[300px] h-[300px] bg-purple-500/15 rounded-full blur-[80px] animate-pulse" style={{ animationDuration: '5s', animationDelay: '1s' }} />

        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(2,6,23,0.8)_100%)] z-[5]" />
      </div>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute h-[1px] w-full bg-gradient-to-r from-transparent via-blue-500/20 to-transparent"
            style={{
              top: `${(i + 1) * 16.67}%`,
              animation: `moveLine 8s linear infinite`,
              animationDelay: `${i * 1}s`
            }}
          />
        ))}
        {[...Array(4)].map((_, i) => (
          <div
            key={`v-${i}`}
            className="absolute w-[1px] h-full bg-gradient-to-b from-transparent via-cyan-500/15 to-transparent"
            style={{
              left: `${(i + 1) * 20}%`,
              animation: `moveLineV 12s linear infinite`,
              animationDelay: `${i * 2}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-20 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto px-6 sm:px-6 lg:px-8 max-w-container">
          {breadcrumbs && breadcrumbs.length > 0 && (
            <nav className="mb-4 flex items-center gap-1 text-sm">
              <Link href="/" className="flex items-center gap-1 text-muted-foreground hover:text-white transition-colors">
                <Home className="h-3.5 w-3.5" />
                Home
              </Link>
              {breadcrumbs.map((item, index) => (
                <span key={index} className="flex items-center gap-1">
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                  {item.href ? (
                    <Link href={item.href} className="text-muted-foreground hover:text-white transition-colors">
                      {item.label}
                    </Link>
                  ) : (
                    <span className="text-primary-400 font-medium">{item.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}

          {subtitle && (
            <span className="mb-3 inline-block rounded-full bg-primary-500/20 px-3 py-1 text-sm font-medium text-primary-300 border border-primary-500/30">
              {subtitle}
            </span>
          )}

          <h1 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl tracking-tight">
            {title}
          </h1>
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
