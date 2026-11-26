import type { College, NewsArticle } from "@/types";

/**
 * Homepage-specific types and interfaces
 */

export { College, NewsArticle };

/**
 * Feature item displayed on hero slides and other sections
 */
export interface FeatureItem {
  icon: React.ElementType;
  bgColor: string;
  iconColor: string;
  title: string;
  description: string;
}
