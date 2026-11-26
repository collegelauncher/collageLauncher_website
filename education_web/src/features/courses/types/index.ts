export interface Course {
  id: number;
  slug: string;
  title: string;
  description: string;
  shortDescription: string;
  image: string;
  bannerImage?: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Expert";
  price: number;
  duration: string;
  lessons: number;
  students: number;
  instructor: {
    name: string;
    image: string;
    title?: string;
  };
  rating: number;
  reviews: number;
  curriculum?: string[];
  requirements?: string[];
  objectives?: string[];
}

export interface CourseFilters {
  search: string;
  category: string;
  level: string;
  priceRange: string;
  sortBy: 'popular' | 'newest' | 'price-low' | 'price-high';
}
