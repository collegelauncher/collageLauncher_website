import Image from "next/image";

interface PopularCollegeCardProps {
  image: string;
  name: string;
  location: string;
  badge?: string;
  badgeColor?: string;
  rating: number;
  reviews?: number;
  logo?: string;
}

export default function PopularCollegeCard({
  image,
  name,
  location,
  badge,
  badgeColor = "bg-accent-light text-accent-hover",
  rating,
  reviews,
  logo,
}: PopularCollegeCardProps) {
  return (
    <div className="bg-background rounded-xl shadow-md overflow-hidden flex flex-col hover:shadow-lg transition-all duration-300">
      {/* Image Section */}
      <div className="relative">
        <Image
          src={image}
          alt={name}
          width={800}
          height={450}
          className="w-full h-[140px] object-cover rounded-t-xl"
        />
        {logo && (
          <div className="absolute bottom-[-20px] left-3">
            <Image
              src={logo}
              alt={`${name} logo`}
              width={80}
              height={80}
              className="w-10 h-10 rounded-full bg-background shadow-md flex items-center justify-center"
            />
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="pt-8 pb-4 px-4 flex flex-col flex-1">
        <h3 className="text-base font-semibold text-foreground mb-1">
          {name}
        </h3>
        <p className="text-xs text-muted-foreground mb-2">{location}</p>
        {badge && (
          <span className={`${badgeColor} text-[10px] px-1.5 py-0.5 rounded-md mb-3 inline-block w-fit`}>
            {badge}
          </span>
        )}

        {/* Rating */}
        <div className="flex items-center gap-1 mt-auto">
          {[1, 2, 3, 4, 5].map((star) => (
            <span
              key={star}
              className="text-yellow-500 text-xs"
              aria-hidden="true"
            >
              ★
            </span>
          ))}
          <span className="text-xs font-medium text-foreground">
            {rating}
          </span>
          {reviews && (
            <span className="text-[10px] text-muted-foreground ml-1">
              ({reviews} reviews)
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
