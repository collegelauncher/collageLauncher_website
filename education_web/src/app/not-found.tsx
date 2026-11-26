import Link from "next/link";
import { Button } from "@/components/ui/Button";
import { HelpCircle, ArrowLeft, GraduationCap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#0b1329] to-[#050914] text-white px-6 relative overflow-hidden">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-blue-600/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full bg-indigo-600/10 blur-[100px] pointer-events-none" />
      
      <div className="text-center max-w-lg relative z-10 space-y-6">
        <div className="inline-flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-500/10 border border-blue-500/20 text-blue-400 mb-2">
          <HelpCircle className="h-10 w-10 animate-bounce" />
        </div>
        
        <h1 className="text-8xl font-black tracking-tighter bg-gradient-to-r from-blue-400 via-indigo-200 to-white bg-clip-text text-transparent">
          404
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-bold text-foreground">
          Page Not Found
        </h2>
        
        <p className="text-slate-400 text-sm md:text-base leading-relaxed max-w-md mx-auto">
          Oops! The page you are looking for doesn't exist, has been removed, or has changed address. Let's get you back on track!
        </p>
        
        <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link href="/">
            <Button size="lg" className="w-full sm:w-auto rounded-full font-bold px-6 h-12 bg-white hover:bg-slate-100 text-slate-900 shadow-lg">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
          <Link href="/colleges">
            <Button size="lg" variant="outline" className="w-full sm:w-auto rounded-full font-bold px-6 h-12 border-slate-700 hover:bg-slate-800 text-white">
              <GraduationCap className="mr-2 h-4.5 w-4.5" />
              Explore Colleges
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
