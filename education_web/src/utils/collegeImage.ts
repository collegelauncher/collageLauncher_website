export const FALLBACK_CAMPUS_IMAGES = [
  "/graphic-era.jpeg",
  "/DIT_Dehradun.webp",
  "/Uttaranchal_University.png",
  "/Shivalik_College.jpg",
  "/Tula_Institute.webp",
  "/JBIT_College.jpeg",
  "/IIT_Delhi.webp",
  "/IIT_Bombay.webp",
  "/IIT_Kanpur.jpg",
  "/IIT_Kharagpur.jpeg",
  "/IIT_Madras.jpeg",
  "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1600&h=900&fit=crop",
  "https://images.unsplash.com/photo-1562774053-701939374585?w=1600&h=900&fit=crop",
  "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1600&h=900&fit=crop",
  "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=1600&h=900&fit=crop"
];

export function getCampusFallbackImage(name: string): string {
  const n = (name || "").toLowerCase();
  if (n.includes("graphic")) return "/graphic-era.jpeg";
  if (n.includes("dit")) return "/DIT_Dehradun.webp";
  if (n.includes("uttaranchal")) return "/Uttaranchal_University.png";
  if (n.includes("shivalik")) return "/Shivalik_College.jpg";
  if (n.includes("tula")) return "/Tula_Institute.webp";
  if (n.includes("jbit") || n.includes("jb institute")) return "/JBIT_College.jpeg";
  if (n.includes("delhi")) return "/IIT_Delhi.webp";
  if (n.includes("bombay") || n.includes("mumbai")) return "/IIT_Bombay.webp";
  if (n.includes("kanpur")) return "/IIT_Kanpur.jpg";
  if (n.includes("kharagpur")) return "/IIT_Kharagpur.jpeg";
  if (n.includes("madras") || n.includes("chennai")) return "/IIT_Madras.jpeg";
  if (n.includes("upes") || n.includes("law")) return "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=1600&h=900&fit=crop";
  if (n.includes("doon")) return "https://images.unsplash.com/photo-1562774053-701939374585?w=1600&h=900&fit=crop";

  let hash = 0;
  for (let i = 0; i < (name || "").length; i++) {
    hash = (name || "").charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % FALLBACK_CAMPUS_IMAGES.length;
  return FALLBACK_CAMPUS_IMAGES[index] || "/placeholder.jpg";
}

export function getCollegeBannerImage(coll: { name?: string; bannerImage?: string | null; image?: string | null }): string {
  if (coll.bannerImage && typeof coll.bannerImage === "string" && coll.bannerImage.trim() !== "" && !coll.bannerImage.includes("/logos/")) {
    return coll.bannerImage.trim();
  }
  if (coll.image && typeof coll.image === "string" && coll.image.trim() !== "" && !coll.image.includes("/logos/") && coll.image !== "/placeholder.jpg") {
    return coll.image.trim();
  }
  return getCampusFallbackImage(coll.name || "");
}
