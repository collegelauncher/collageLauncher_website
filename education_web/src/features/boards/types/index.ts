export interface Board {
  id: number;
  slug: string;
  name: string;
  description: string;
  image: string;
  type: "School" | "College" | "University" | "Institute";
  state: string;
  established: number;
  affiliation: string;
  courses: string[];
  facilities: string[];
  contact: { phone: string; email: string; website?: string };
  address: string;
  rating: number;
  reviews: number;
}

export interface BoardFilters {
  type: string;
  state: string;
  search: string;
}