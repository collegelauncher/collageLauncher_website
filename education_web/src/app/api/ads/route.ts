import { NextResponse } from "next/server";

interface AdPlacement {
  id: string;
  page: "colleges" | "courses" | "all";
  position: "top" | "sidebar" | "central";
  title: string;
  subtitle?: string;
  imageUrl: string;
  targetUrl: string;
  badge?: string;
  ctaText?: string;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = searchParams.get("page") || "all";
  const position = searchParams.get("position");

  // Attempt to fetch live ad assets from general settings
  let backendSettings: any = null;
  try {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_URL ||
      (process.env.NODE_ENV === "production"
        ? "https://lightseagreen-deer-821963.hostingersite.com/api"
        : "http://localhost:5000/api");

    const res = await fetch(`${backendUrl}/public/settings/general`, {
      next: { revalidate: 60 },
    });
    if (res.ok) {
      const data = await res.json();
      backendSettings = data?.data;
    }
  } catch (err) {
    // Non-fatal, gracefully fall back to local assets
  }

  const topAdImg =
    backendSettings?.collegeHorizontalAdImg ||
    backendSettings?.heroTopAdImg ||
    "https://res.cloudinary.com/dxuygwac7/image/upload/v1792669340/college_launcher/banners/81ee21c3-93df-4899-bfdf-ebf21818d994.webp";
  const topAdUrl = backendSettings?.collegeHorizontalAdUrl || "/colleges";

  const sidebarAdImg =
    backendSettings?.collegeSidebarAdImg ||
    backendSettings?.homeSidebarAdImg ||
    "https://res.cloudinary.com/dxuygwac7/image/upload/v1792669368/college_launcher/banners/d85d538d-0814-4afd-86c6-5a5e9230eb0e.webp";
  const sidebarAdUrl = backendSettings?.collegeSidebarAdUrl || "/apply";

  const centralAdImg =
    backendSettings?.homeHorizontalAdImg2 ||
    backendSettings?.homeHorizontalAdImg ||
    "https://res.cloudinary.com/dxuygwac7/image/upload/v1790144476/college_launcher/banners/6f9013ce-3d4b-4bff-9b5d-e7297e153fb1.webp";
  const centralAdUrl = backendSettings?.homeHorizontalAdUrl2 || "/colleges";

  const adsByPosition: Record<"top" | "sidebar" | "central", AdPlacement> = {
    top: {
      id: `ad-${page}-top`,
      page: page as any,
      position: "top",
      title: page === "courses" ? "Featured Certification & Degree Programs 2026" : "Admission 2026 — Top Universities & Colleges",
      subtitle: "Explore high-ranking institutions, fee waivers & specialized scholarship opportunities.",
      imageUrl: topAdImg,
      targetUrl: topAdUrl,
      badge: "SPONSORED",
      ctaText: "Apply Now",
    },
    sidebar: {
      id: `ad-${page}-sidebar`,
      page: page as any,
      position: "sidebar",
      title: "Get 1-on-1 Free Admission Guidance",
      subtitle: "Connect with certified academic counselors today.",
      imageUrl: sidebarAdImg,
      targetUrl: sidebarAdUrl,
      badge: "FEATURED PARTNER",
      ctaText: "Learn More",
    },
    central: {
      id: `ad-${page}-central`,
      page: page as any,
      position: "central",
      title: page === "courses" ? "Trending Industry-Ready Degree Courses" : "Explore Top Rated Private & Central Universities",
      subtitle: "Special university partner offers & direct admission assistance.",
      imageUrl: centralAdImg,
      targetUrl: centralAdUrl,
      badge: "ADVERTISEMENT",
      ctaText: "Explore Now",
    },
  };

  if (position && (position === "top" || position === "sidebar" || position === "central")) {
    return NextResponse.json({
      success: true,
      page,
      ad: adsByPosition[position],
    });
  }

  return NextResponse.json({
    success: true,
    page,
    ads: adsByPosition,
  });
}
