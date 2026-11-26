import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import Script from "next/script";
import "@/styles/globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Providers } from "@/providers";
import { PageWrapper } from "@/components/PageWrapper";
import { ScrollToTop } from "@/components/ui/ScrollToTop";
import { CookieConsent } from "@/components/common";
import AIChatbot from "@/components/common/AIChatbot";
import VisitorTracker from "@/components/common/VisitorTracker";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-poppins",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#1a2340",
};

export const metadata: Metadata = {
  title: "CollegeLauncher - Find Best Colleges & Courses in India",
  description: "India's most trusted college discovery platform helping students make informed decisions about their education journey.",
  keywords: "colleges, engineering, medical, MBA, IIT, IIM, AIIMS, NIRF rankings, college admissions, India education",
  icons: {
    icon: "/darktheme_logo.svg",
    apple: "/darktheme_logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`h-full bg-[#06142c] ${inter.variable} ${poppins.variable}`}>
      <body className="flex min-h-full flex-col bg-secondary text-foreground antialiased font-sans">
        <Providers>
          <Header />
          <PageWrapper>{children}</PageWrapper>
          <Footer />
          <ScrollToTop />
          <CookieConsent />
          <AIChatbot />
          <VisitorTracker />
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_ID || "G-COLLEGE_LAUNCHER"}`} strategy="afterInteractive" />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag("js", new Date()); gtag("config", "${process.env.NEXT_PUBLIC_GA_ID || "G-COLLEGE_LAUNCHER"}");`}
          </Script>
        </Providers>
      </body>
    </html>
  );
}
