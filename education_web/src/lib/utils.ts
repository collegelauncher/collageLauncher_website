import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatINR(price: number): string {
  if (price === 0) return "Free";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price).replace("₹", "₹");
}

export function normalizeClassName(cls: string): string {
  return cls.replace(/\s+/g, " ").trim();
}

/**
 * Builds an outbound URL for official college websites with UTM tracking parameters
 * and referral tags so that destination websites recognise traffic from College Launcher.
 */
export function getOutboundCollegeUrl(rawUrl: string, collegeSlug?: string): string {
  if (!rawUrl) return "#";
  let formatted = rawUrl.trim();
  if (!/^https?:\/\//i.test(formatted)) {
    formatted = `https://${formatted}`;
  }
  try {
    const url = new URL(formatted);
    url.searchParams.set("utm_source", "collegelauncher.in");
    url.searchParams.set("utm_medium", "referral");
    url.searchParams.set("utm_campaign", "college_profile");
    if (collegeSlug) {
      url.searchParams.set("utm_content", collegeSlug);
    }
    url.searchParams.set("ref", "collegelauncher.in");
    return url.toString();
  } catch {
    const separator = formatted.includes("?") ? "&" : "?";
    const slugParam = collegeSlug ? `&utm_content=${encodeURIComponent(collegeSlug)}` : "";
    return `${formatted}${separator}utm_source=collegelauncher.in&utm_medium=referral&utm_campaign=college_profile${slugParam}&ref=collegelauncher.in`;
  }
}