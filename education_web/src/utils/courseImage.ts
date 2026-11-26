/**
 * Dedicated Course Image Resolver
 * Provides category-tailored, high-resolution educational images for courses
 * such as B.Tech, MBA, MCA, MBBS, Law, Pharmacy, etc.
 */

export interface CourseImageCategory {
  keywords: string[];
  images: string[];
}

export const COURSE_STREAM_IMAGES: Record<string, string[]> = {
  // Engineering / B.Tech / M.Tech
  engineering: [
    "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800&auto=format&fit=crop&q=80",
  ],
  // Computer Applications / BCA / MCA / IT / AI / Data Science
  computer: [
    "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&auto=format&fit=crop&q=80",
  ],
  // Management / MBA / BBA / PGDM / Business
  management: [
    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800&auto=format&fit=crop&q=80",
  ],
  // Medical / MBBS / BDS / Nursing / Healthcare
  medical: [
    "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?w=800&auto=format&fit=crop&q=80",
  ],
  // Pharmacy / B.Pharm / M.Pharm
  pharmacy: [
    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&auto=format&fit=crop&q=80",
  ],
  // Law / LLB / LLM / Judicial
  law: [
    "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1505664194779-8beaceb93744?w=800&auto=format&fit=crop&q=80",
  ],
  // Commerce / B.Com / M.Com / CA / CS / Finance
  commerce: [
    "https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=80",
  ],
  // Design / Architecture / Fashion / Interior / Animation
  design: [
    "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=800&auto=format&fit=crop&q=80",
  ],
  // Science / B.Sc / M.Sc / Biotechnology / Research
  science: [
    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=800&auto=format&fit=crop&q=80",
  ],
  // Hotel Management / Hospitality / Culinary
  hospitality: [
    "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800&auto=format&fit=crop&q=80",
  ],
  // Arts / Humanities / Journalism / Mass Communication
  arts: [
    "https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=800&auto=format&fit=crop&q=80",
    "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80",
  ],
  // Agriculture / Forestry
  agriculture: [
    "https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=800&auto=format&fit=crop&q=80",
  ],
  // Education / B.Ed / M.Ed
  education: [
    "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=800&auto=format&fit=crop&q=80",
  ],
};

function pickDeterministic(arr: string[], seedStr: string): string {
  if (!arr || arr.length === 0) return "";
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = seedStr.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idx = Math.abs(hash) % arr.length;
  return arr[idx];
}

/**
 * Returns a high quality image specifically representing the course program/stream
 */
export function getCourseSpecificImage(course: {
  title?: string;
  name?: string;
  category?: string;
  image?: string;
  id?: string | number;
}, fallbackCollegeImage?: string): string {
  const title = (course?.title || course?.name || "").toLowerCase();
  const category = (course?.category || "").toLowerCase();
  const seed = `${title}-${course?.id || ""}`;

  // 1. Computer Applications / Coding / IT
  if (
    title.includes("mca") ||
    title.includes("bca") ||
    title.includes("computer application") ||
    title.includes("data science") ||
    title.includes("artificial intelligence") ||
    title.includes("machine learning") ||
    title.includes("cyber security") ||
    title.includes("software") ||
    title.includes("information technology") ||
    category.includes("computer") ||
    category.includes("it")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.computer, seed);
  }

  // 2. Engineering / B.Tech / M.Tech / B.E.
  if (
    title.includes("btech") ||
    title.includes("b.tech") ||
    title.includes("mtech") ||
    title.includes("m.tech") ||
    title.includes("b.e.") ||
    title.includes("engineering") ||
    title.includes("robotics") ||
    title.includes("mechanical") ||
    title.includes("civil") ||
    title.includes("electrical") ||
    category.includes("engineering")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.engineering, seed);
  }

  // 3. Management / MBA / BBA / PGDM
  if (
    title.includes("mba") ||
    title.includes("bba") ||
    title.includes("pgdm") ||
    title.includes("executive mba") ||
    title.includes("management") ||
    title.includes("business") ||
    title.includes("marketing") ||
    title.includes("human resource") ||
    title.includes("finance") ||
    category.includes("management") ||
    category.includes("business")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.management, seed);
  }

  // 4. Pharmacy / B.Pharm / M.Pharm
  if (
    title.includes("pharm") ||
    title.includes("b.pharm") ||
    title.includes("m.pharm") ||
    title.includes("d.pharm") ||
    category.includes("pharmacy")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.pharmacy, seed);
  }

  // 5. Medical / MBBS / BDS / Nursing / Healthcare
  if (
    title.includes("mbbs") ||
    title.includes("bds") ||
    title.includes("medical") ||
    title.includes("nursing") ||
    title.includes("health") ||
    title.includes("dental") ||
    category.includes("medical")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.medical, seed);
  }

  // 6. Law / LLB / LLM / Judicial
  if (
    title.includes("law") ||
    title.includes("llb") ||
    title.includes("ll.b") ||
    title.includes("llm") ||
    title.includes("ll.m") ||
    title.includes("judic") ||
    category.includes("law")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.law, seed);
  }

  // 7. Commerce / B.Com / M.Com / CA / CS / Accounting
  if (
    title.includes("b.com") ||
    title.includes("bcom") ||
    title.includes("m.com") ||
    title.includes("mcom") ||
    title.includes("ca ") ||
    title.includes("cma") ||
    title.includes("chartered") ||
    title.includes("accounting") ||
    category.includes("commerce") ||
    category.includes("finance") ||
    category.includes("ca-cs")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.commerce, seed);
  }

  // 8. Design / Fashion / Animation / Architecture
  if (
    title.includes("design") ||
    title.includes("b.des") ||
    title.includes("m.des") ||
    title.includes("fashion") ||
    title.includes("interior") ||
    title.includes("animation") ||
    title.includes("architecture") ||
    title.includes("b.arch") ||
    category.includes("design") ||
    category.includes("animation")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.design, seed);
  }

  // 9. Hotel Management / Hospitality / Catering / Tourism
  if (
    title.includes("hotel") ||
    title.includes("hospitality") ||
    title.includes("bhm") ||
    title.includes("catering") ||
    title.includes("culinary") ||
    title.includes("tourism") ||
    category.includes("hotel") ||
    category.includes("hospitality")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.hospitality, seed);
  }

  // 10. Science / B.Sc / M.Sc / Biotechnology / Chemistry / Physics
  if (
    title.includes("b.sc") ||
    title.includes("bsc") ||
    title.includes("m.sc") ||
    title.includes("msc") ||
    title.includes("science") ||
    title.includes("biotech") ||
    title.includes("chemistry") ||
    category.includes("science")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.science, seed);
  }

  // 11. Agriculture / Forestry
  if (
    title.includes("agri") ||
    title.includes("horticulture") ||
    title.includes("forestry") ||
    category.includes("agriculture")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.agriculture, seed);
  }

  // 12. Education / B.Ed / M.Ed
  if (
    title.includes("b.ed") ||
    title.includes("bed") ||
    title.includes("m.ed") ||
    title.includes("med") ||
    title.includes("education") ||
    category.includes("education")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.education, seed);
  }

  // 13. Arts / Humanities / Journalism / Media
  if (
    title.includes("arts") ||
    title.includes("journalism") ||
    title.includes("mass comm") ||
    title.includes("media") ||
    title.includes("literature") ||
    title.includes("b.a.") ||
    title.includes("m.a.") ||
    category.includes("arts") ||
    category.includes("humanities") ||
    category.includes("media")
  ) {
    return pickDeterministic(COURSE_STREAM_IMAGES.arts, seed);
  }

  // 14. Fallback to college image or general academic image
  if (
    fallbackCollegeImage &&
    typeof fallbackCollegeImage === "string" &&
    fallbackCollegeImage.trim() !== "" &&
    !fallbackCollegeImage.includes("placeholder") &&
    !fallbackCollegeImage.includes("placehold.co") &&
    !fallbackCollegeImage.includes("/logos/")
  ) {
    return fallbackCollegeImage;
  }

  return "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80";
}
