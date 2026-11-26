import { Metadata } from "next";
import ClientPage from "./ClientPage";

interface PageProps {
  params: Promise<{ city: string }>;
}

function capitalizeWords(str: string) {
  return str
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { city } = await params;
  const formattedCity = capitalizeWords(city);

  return {
    title: `Top Colleges in ${formattedCity} | CollegeLauncher`,
    description: `Find the best and top-ranked colleges in ${formattedCity}. Explore courses, fees, admission details, and placements for colleges in ${formattedCity}.`,
    keywords: `colleges in ${formattedCity}, top colleges in ${formattedCity}, best colleges in ${formattedCity}, admission in ${formattedCity} colleges, engineering colleges in ${formattedCity}, medical colleges in ${formattedCity}, mba colleges in ${formattedCity}`,
  };
}

export default async function CollegesInCityPage({ params }: PageProps) {
  const { city } = await params;
  const formattedCity = capitalizeWords(city);
  
  return <ClientPage city={formattedCity} />;
}
