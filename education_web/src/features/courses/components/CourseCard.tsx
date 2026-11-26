import Link from "next/link";
import Image from "next/image";
import { Users, BookOpen, Clock, Star, BookOpen as LessonsIcon } from "lucide-react";
import { Card, CardTitle, CardFooter } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/shared/Badge";
import type { Course } from "@/features/courses/types";

interface CourseCardProps {
  course: Course;
  variant?: 'default' | 'compact' | 'horizontal';
}

export function CourseCard({ course, variant = 'default' }: CourseCardProps) {
  if (variant === 'compact') {
    return (
      <Link href={`/courses/${course.slug}`}>
        <Card className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-background transition-all hover:border-primary/30 hover:shadow-lg">
          <div className="relative h-32 w-full shrink-0 overflow-hidden">
            <img
              src={course.image || "/graphic-era.jpeg"}
              alt={course.title}
              loading="lazy"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = "/graphic-era.jpeg";
              }}
            />
            <div className="absolute left-2 top-2">
              <Badge variant={course.level === "Beginner" ? "success" : course.level === "Intermediate" ? "warning" : "danger"} size="sm">
                {course.level}
              </Badge>
            </div>
          </div>
          <div className="p-4 flex-1 flex flex-col">
            <h3 className="mb-1 text-sm font-semibold text-foreground line-clamp-2">{course.title}</h3>
            <p className="text-xs text-muted-foreground mb-2">{course.instructor.name}</p>
            <div className="mt-auto flex items-center justify-between text-xs">
              <span className="flex items-center gap-1 text-yellow-600">
                <Star className="h-3.5 w-3.5 fill-yellow-400" /> {course.rating}
              </span>
              <span className="font-bold text-primary">${course.price}</span>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  if (variant === 'horizontal') {
    return (
      <Link href={`/courses/${course.slug}`}>
        <div className="group flex gap-4 rounded-xl border border-border bg-background p-4 transition-all hover:border-primary/30 hover:shadow-lg">
          <div className="relative h-16 w-24 flex-shrink-0 overflow-hidden rounded-lg">
            <img
              src={course.image || "/graphic-era.jpeg"}
              alt={course.title}
              loading="lazy"
              className="w-full h-full object-cover"
              onError={(e) => {
                const target = e.currentTarget;
                target.onerror = null;
                target.src = "/graphic-era.jpeg";
              }}
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-foreground text-sm mb-1 line-clamp-2">{course.title}</h3>
            <p className="text-xs text-muted-foreground mb-1">{course.instructor.name}</p>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1 text-yellow-600">
                <Star className="h-3.5 w-3.5 fill-yellow-400" /> {course.rating}
              </span>
              <span className="flex items-center gap-1 text-muted-foreground">
                <Users className="h-3.5 w-3.5" /> {course.students}
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end justify-center">
            <span className="font-bold text-primary text-sm">${course.price}</span>
            {course.price === 0 && <Badge variant="success" size="sm">Free</Badge>}
          </div>
        </div>
      </Link>
    );
  }

  // Default large card
  return (
    <Link href={`/courses/${course.slug}`}>
      <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm transition-all hover:shadow-xl hover:-translate-y-1">
        <div className="relative h-44 w-full shrink-0 overflow-hidden">
          <img
            src={course.image || "/graphic-era.jpeg"}
            alt={course.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => {
              const target = e.currentTarget;
              target.onerror = null;
              target.src = "/graphic-era.jpeg";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          <div className="absolute left-3 top-3 flex gap-2">
            <Badge variant={course.level === "Beginner" ? "success" : course.level === "Intermediate" ? "warning" : "danger"}>
              {course.level}
            </Badge>
            {course.price === 0 && <Badge variant="default">Free</Badge>}
          </div>

          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-sm px-2.5 py-1">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-sm font-semibold text-white">{course.rating}</span>
            <span className="text-xs text-muted-foreground">({course.reviews})</span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <CardTitle className="line-clamp-2 text-lg font-semibold leading-snug text-foreground group-hover:text-primary transition-colors">
            {course.title}
          </CardTitle>

          <p className="text-sm text-muted-foreground mb-3">{course.instructor.name}</p>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">
            {course.description}
          </p>

          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4 pt-4 border-t border-border">
            <span className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" /> {course.duration}
            </span>
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" /> {course.lessons} lessons
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="h-4 w-4" /> {course.students.toLocaleString()}
            </span>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-border">
            <div>
              {course.price === 0 ? (
                <span className="text-lg font-bold text-green-600">Free</span>
              ) : (
                <span className="text-lg font-bold text-primary">${course.price}</span>
              )}
            </div>
            <Button size="sm" className="rounded-full">
              View Details
            </Button>
          </div>
        </div>
      </Card>
    </Link>
  );
}
