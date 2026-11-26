"use client";

import Link from "next/link";
import { CmsContentOrFallback } from "@/components/common";

import {
    ShieldCheck,
    Info,
    Share2,
    Lock,
    Cookie,
    Clock,
    UserCheck,
    Baby,
    ExternalLink,
    RefreshCw,
    Mail,
    Phone,
    ChevronRight,
} from "lucide-react";

const LAST_UPDATED = "May 7, 2025";

const sections = [
    {
        id: "information-we-collect",
        icon: Info,
        title: "Information We Collect",
        content: [
            "We may collect personal information that you voluntarily provide to us when you fill out forms, register, or contact us. This information may include your name, phone number, email address, city, academic details, and any other information relevant to your admission requirements.",
            "We may also collect technical information automatically, such as your IP address, browser type, device information, and browsing behavior on our website. In certain cases, we may request documents such as academic certificates or identification details strictly for the purpose of assisting with college admissions.",
        ],
    },
    {
        id: "use-of-information",
        icon: UserCheck,
        title: "Use of Information",
        content: [
            "The information collected is used to provide and improve our services. This includes offering admission guidance, assisting with college applications, responding to inquiries, and sharing relevant information about courses, colleges, or opportunities. We may also use your information to contact you through phone calls, emails, SMS, or messaging platforms such as WhatsApp.",
        ],
    },
    {
        id: "sharing-of-information",
        icon: Share2,
        title: "Sharing of Information",
        content: [
            "We may share your information with colleges, universities, or authorized educational partners for the purpose of facilitating admissions. We may also share information with trusted service providers who support our operations, such as customer management systems or communication tools.",
            "We do not sell or rent your personal information to third parties.",
        ],
    },
    {
        id: "data-security",
        icon: Lock,
        title: "Data Security",
        content: [
            "We implement reasonable security practices to protect your personal information from unauthorized access, disclosure, alteration, or destruction. While we strive to use commercially acceptable means to protect your data, no method of transmission over the internet is completely secure.",
        ],
    },
    {
        id: "cookies",
        icon: Cookie,
        title: "Cookies",
        content: [
            "Our website may use cookies and similar technologies to enhance user experience, analyze website performance, and improve our services. You may choose to disable cookies through your browser settings, although this may affect certain functionalities of the website.",
        ],
    },
    {
        id: "data-retention",
        icon: Clock,
        title: "Data Retention",
        content: [
            "We retain your personal information only for as long as necessary to fulfill the purposes outlined in this policy, comply with legal obligations, and resolve disputes.",
        ],
    },
    {
        id: "your-rights",
        icon: UserCheck,
        title: "Your Rights",
        content: [
            "You have the right to access, update, or request deletion of your personal information. You may also withdraw your consent for data processing at any time by contacting us using the details provided below.",
        ],
    },
    {
        id: "childrens-privacy",
        icon: Baby,
        title: "Children's Privacy",
        content: [
            "Our services are intended for students seeking admission guidance. If you are under the age of 18, you are advised to use our services under the supervision of a parent or guardian.",
        ],
    },
    {
        id: "third-party-links",
        icon: ExternalLink,
        title: "Third-Party Links",
        content: [
            "Our website may contain links to third-party websites. We are not responsible for the privacy practices or content of such external sites.",
        ],
    },
    {
        id: "changes-to-policy",
        icon: RefreshCw,
        title: "Changes to This Policy",
        content: [
            "We reserve the right to update or modify this Privacy Policy at any time. Any changes will be reflected on this page with an updated revision date.",
        ],
    },
];

export default function PrivacyPage() {
    const fallback = (
        <main className="min-h-screen bg-secondary">
            {/* ── Hero ── */}
            <div className="w-full py-14 md:py-20 bg-primary-topbar">
                <div className="max-w-4xl mx-auto px-6 text-center">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 mb-6">
                        <ShieldCheck className="h-7 w-7 text-accent" />
                    </div>
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4 tracking-tight">
                        Privacy Policy
                    </h1>
                    <p className="text-muted-foreground text-base md:text-lg max-w-xl mx-auto leading-relaxed">
                        We are committed to protecting your privacy and handling your data with transparency and care.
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
                    <span className="text-foreground font-medium">Privacy Policy</span>
                </div>
            </div>

            {/* ── Body ── */}
            <div className="max-w-4xl mx-auto px-6 py-12 md:py-16">

                {/* Intro card */}
                <div className="rounded-2xl border border-accent-light bg-accent-light p-6 mb-10">
                    <p className="text-sm md:text-base text-foreground leading-relaxed">
                        <span className="font-semibold text-foreground">College Launcher</span> ("we", "our", "us") is committed to protecting the privacy of users who visit our website and use our services. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you access{" "}
                        <Link href="https://www.collegelauncher.in/privacy" className="text-accent-hover underline underline-offset-2 hover:text-accent-hover transition-colors" target="_blank" rel="noopener noreferrer">
                            collegelauncher.in
                        </Link>{" "}
                        and use our admission guidance services.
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
                        return (
                            <div
                                key={section.id}
                                id={section.id}
                                className="rounded-2xl border border-border bg-background shadow-sm overflow-hidden scroll-mt-24"
                            >
                                <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-secondary">
                                    <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
                                        <Icon className="h-4 w-4 text-white" />
                                    </div>
                                    <h2 className="text-base font-semibold text-foreground">
                                        <span className="text-accent mr-2 font-bold">{i + 1}.</span>
                                        {section.title}
                                    </h2>
                                </div>
                                <div className="px-6 py-5 space-y-3">
                                    {section.content.map((para, j) => (
                                        <p key={j} className="text-sm md:text-base text-muted-foreground leading-relaxed">
                                            {para}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Contact card */}
                <div
                    className="mt-10 rounded-2xl p-8 text-white bg-primary-topbar"
                >
                    <h2 className="text-xl font-bold mb-2">Contact Information</h2>
                    <p className="text-muted-foreground text-sm mb-6">
                        If you have any questions or concerns regarding this Privacy Policy, reach out to us.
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

    return <CmsContentOrFallback slug="privacy" fallback={fallback} />;
}
