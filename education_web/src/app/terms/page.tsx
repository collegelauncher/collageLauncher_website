"use client";

import Link from "next/link";
import { CmsContentOrFallback } from "@/components/common";

import {
    ScrollText,
    GraduationCap,
    Globe,
    FileText,
    Briefcase,
    ShieldOff,
    CreditCard,
    XCircle,
    RefreshCw,
    Scale,
    Mail,
    Phone,
    ChevronRight,
    Clock,
    AlertTriangle,
} from "lucide-react";

const LAST_UPDATED = "May 7, 2025";

const sections = [
    {
        id: "about-the-service",
        icon: GraduationCap,
        title: "About the Service",
        highlight: null,
        content: [
            "College Launcher provides admission guidance and assistance to students seeking enrollment in colleges and universities. We offer support in selecting suitable courses, understanding admission procedures, and facilitating applications.",
            "We do not guarantee admission to any college or university, as final decisions are made solely by the respective institutions based on their eligibility criteria and admission policies.",
        ],
    },
    {
        id: "use-of-website",
        icon: Globe,
        title: "Use of Website",
        highlight: null,
        content: [
            "You agree to use this website only for lawful purposes. You must not use the website in any way that may cause damage, disrupt access, or impair its functionality. Unauthorized use, including attempts to gain access to restricted areas or misuse of data, is strictly prohibited.",
        ],
    },
    {
        id: "user-information",
        icon: FileText,
        title: "User Information",
        highlight: null,
        content: [
            "By submitting your details on our website, you confirm that the information provided is accurate and complete. You agree that we may use your information to contact you and provide services related to admission guidance.",
            "You are responsible for maintaining the confidentiality of any information you share and for ensuring that your submissions do not violate any applicable laws.",
        ],
    },
    {
        id: "intellectual-property",
        icon: ScrollText,
        title: "Intellectual Property",
        highlight: null,
        content: [
            "All content on this website, including text, graphics, logos, and design, is the property of College Launcher unless otherwise stated. You may not copy, reproduce, distribute, or use any content without prior written permission.",
        ],
    },
    {
        id: "third-party-services",
        icon: Briefcase,
        title: "Third-Party Services",
        highlight: null,
        content: [
            "Our website and services may involve interaction with third-party colleges, universities, or service providers. We are not responsible for the actions, decisions, or policies of these third parties.",
            "Any agreements or interactions you have with third-party institutions are solely between you and those institutions.",
        ],
    },
    {
        id: "limitation-of-liability",
        icon: ShieldOff,
        title: "Limitation of Liability",
        highlight: "important",
        content: [
            "College Launcher shall not be held liable for any direct, indirect, incidental, or consequential damages arising from the use of our website or services. This includes, but is not limited to, loss of data, delays in admission processes, or decisions made by educational institutions.",
            "We do not guarantee uninterrupted or error-free operation of the website.",
        ],
    },
    {
        id: "payments-and-fees",
        icon: CreditCard,
        title: "Payments and Fees",
        highlight: null,
        content: [
            "If any service fees are applicable, they will be clearly communicated to you before processing. All payments made are subject to the agreed terms at the time of transaction.",
        ],
    },
    {
        id: "termination",
        icon: XCircle,
        title: "Termination",
        highlight: null,
        content: [
            "We reserve the right to suspend or terminate access to our website or services at any time without prior notice if we believe there has been a violation of these Terms and Conditions.",
        ],
    },
    {
        id: "changes-to-terms",
        icon: RefreshCw,
        title: "Changes to Terms",
        highlight: null,
        content: [
            "We may update these Terms and Conditions from time to time. Continued use of the website after changes are posted constitutes your acceptance of the revised terms.",
        ],
    },
    {
        id: "governing-law",
        icon: Scale,
        title: "Governing Law",
        highlight: null,
        content: [
            "These Terms and Conditions shall be governed by and interpreted in accordance with the laws of India. Any disputes arising in connection with these terms shall be subject to the jurisdiction of the appropriate courts.",
        ],
    },
];

export default function TermsPage() {
    const fallback = (
        <main className="min-h-screen bg-secondary">
            {/* ── Hero ── */}
            <div className="w-full py-14 md:py-20 bg-primary-topbar">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 mb-6">
                        <ScrollText className="h-7 w-7 text-accent" />
                    </div>
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 tracking-tight">
                        Terms &amp; Conditions
                    </h1>
                    <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed">
                        Please read these terms carefully before accessing or using our website and services.
                    </p>
                    <div className="mt-6 inline-flex items-center gap-2 text-xs text-muted-foreground bg-background/5 border border-white/10 rounded-full px-4 py-2">
                        <Clock className="h-3.5 w-3.5" />
                        Last updated: {LAST_UPDATED}
                    </div>
                </div>
            </div>

            {/* ── Breadcrumb ── */}
            <div className="border-b border-border bg-background">
                <div className="max-w-4xl mx-auto px-6 py-3 flex items-center gap-2 text-sm text-muted-foreground">
                    <Link href="/" className="hover:text-accent transition-colors">Home</Link>
                    <ChevronRight className="h-3.5 w-3.5" />
                    <span className="text-foreground font-medium">Terms &amp; Conditions</span>
                </div>
            </div>

            {/* ── Body ── */}
            <div className="max-w-4xl mx-auto px-6 py-12 md:py-16">

                {/* Intro card */}
                <div className="rounded-2xl border border-accent-light bg-accent-light p-6 mb-10">
                    <p className="text-sm md:text-base text-foreground leading-relaxed">
                        Welcome to <span className="font-semibold text-foreground">College Launcher</span>. By accessing or using our website{" "}
                        <Link href="https://www.collegelauncher.in" className="text-accent-hover underline underline-offset-2 hover:text-accent-hover transition-colors" target="_blank" rel="noopener noreferrer">
                            collegelauncher.in
                        </Link>{" "}
                        and our services, you agree to comply with and be bound by the following Terms and Conditions. If you do not agree with any part of these terms, you should not use our website or services.
                    </p>
                </div>

                {/* Table of contents */}
                <div className="rounded-2xl border border-border bg-background p-6 mb-10 shadow-sm">
                    <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                        Table of Contents
                    </h2>
                    <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {sections.map((s, i) => (
                            <li key={s.id}>
                                <a
                                    href={`#${s.id}`}
                                    className="flex items-center gap-2 text-sm text-muted-foreground hover:text-accent transition-colors group"
                                >
                                    <span className="flex-shrink-0 w-5 h-5 rounded-full bg-accent-light text-accent-hover text-[10px] font-bold flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors">
                                        {i + 1}
                                    </span>
                                    {s.title}
                                </a>
                            </li>
                        ))}
                    </ol>
                </div>

                {/* Sections */}
                <div className="space-y-8">
                    {sections.map((section, i) => {
                        const Icon = section.icon;
                        const isImportant = section.highlight === "important";

                        return (
                            <div
                                key={section.id}
                                id={section.id}
                                className={`rounded-2xl border shadow-sm overflow-hidden scroll-mt-24 ${isImportant
                                    ? "border-accent bg-accent-light"
                                    : "border-border bg-background"
                                    }`}
                            >
                                <div
                                    className={`flex items-center gap-3 px-6 py-4 border-b ${isImportant
                                        ? "border-accent-light bg-accent-light/60"
                                        : "border-border bg-secondary"
                                        }`}
                                >
                                    <div
                                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${isImportant ? "bg-accent" : "bg-accent"
                                            }`}
                                    >
                                        <Icon className="h-4 w-4 text-white" />
                                    </div>
                                    <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                                        <span className="text-accent font-bold">{i + 1}.</span>
                                        {section.title}
                                        {isImportant && (
                                            <span className="ml-1 inline-flex items-center gap-1 text-[10px] font-semibold bg-accent text-white rounded-full px-2 py-0.5 uppercase tracking-wide">
                                                <AlertTriangle className="h-2.5 w-2.5" />
                                                Important
                                            </span>
                                        )}
                                    </h2>
                                </div>
                                <div className="px-6 py-5 space-y-3">
                                    {section.content.map((para, j) => (
                                        <p
                                            key={j}
                                            className={`text-sm md:text-base leading-relaxed ${isImportant ? "text-foreground" : "text-muted-foreground"
                                                }`}
                                        >
                                            {para}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Agreement banner */}
                <div className="mt-10 rounded-2xl border border-border bg-background shadow-sm p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <Scale className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-foreground">By using College Launcher, you accept these terms.</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                            Continued use of our services after any updates constitutes your acceptance of the revised terms.
                        </p>
                    </div>
                </div>

                {/* Contact card */}
                <div
                    className="mt-6 rounded-2xl p-8 text-white bg-primary-topbar"
                >
                    <h2 className="text-xl font-bold mb-2">Contact Information</h2>
                    <p className="text-muted-foreground text-sm mb-6">
                        For any questions regarding these Terms and Conditions, reach out to us.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4">
                        <Link
                            href="mailto:contact@collegelauncher.in"
                            className="flex items-center gap-3 bg-background/10 border border-white/10 rounded-xl px-5 py-3 text-sm hover:bg-background/20 transition-colors"
                        >
                            <Mail className="h-4 w-4 text-accent flex-shrink-0" />
                            contact@collegelauncher.in
                        </Link>
                        <Link
                            href="tel:9690011122"
                            className="flex items-center gap-3 bg-background/10 border border-white/10 rounded-xl px-5 py-3 text-sm hover:bg-background/20 transition-colors"
                        >
                            <Phone className="h-4 w-4 text-accent flex-shrink-0" />
                            +91 9690011122
                        </Link>
                    </div>
                </div>
            </div>
        </main>
    );

    return <CmsContentOrFallback slug="terms" fallback={fallback} />;
}
