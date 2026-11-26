export interface College {
  id: number;
  slug: string;
  name: string;
  description: string;
  shortDescription: string;
  image: string;
  logo?: string;
  bannerImage?: string;
  location: string;
  city: string;
  state: string;
  country: string;
  type: "Public" | "Private";
  founded: number;
  students: number;
  courses: number;
  rating: number;
  ranking: number;
  facilities: string[];
  highlights: string[];
  admissionRequirements: string[];
  applicationDeadline: string;
  tuitionFee: { domestic: string; international: string };
  shortName?: string;
  reviews?: number;
}

export interface CollegeFilters {
  search: string;
  type: string;
  city: string;
  minRating: number;
  sortBy: 'rating' | 'popular' | 'founded';
}
