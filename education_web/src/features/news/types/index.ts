export interface NewsArticle {
  id: number;
  slug: string;
  title: string;
  description: string;
  content: string;
  image: string;
  category: string;
  categoryBadge: "blue" | "green" | "yellow" | "red" | "purple" | "white";
  author: { name: string; avatar?: string; };
  date: string;
  readTime: string;
  tags: string[];
  featured?: boolean;
}
export interface NewsFilters { category: string; search: string; }