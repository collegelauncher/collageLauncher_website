"use client";

import { useState } from "react";
import Image from "next/image";
import { MappedCollege } from "@/features/colleges/hooks/useColleges";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useApplication } from "@/context/ApplicationContext";
import { useRouter } from "next/navigation";
import { CheckCircle, MapPin, Users, GraduationCap, Star } from "lucide-react";

interface CollegeSelectionProps {
  colleges: MappedCollege[];
  mode: "single" | "multiple";
  onComplete?: () => void;
}

export function CollegeSelection({ colleges, mode, onComplete }: CollegeSelectionProps) {
  const { draft, selectColleges } = useApplication();
  const router = useRouter();
  const [selectedIds, setSelectedIds] = useState<number[]>(draft.selectedColleges);

  const handleToggle = (id: number) => {
    if (mode === "single") {
      setSelectedIds([id]);
      selectColleges([id]);
    } else {
      setSelectedIds((prev) => {
        if (prev.includes(id)) {
          return prev.filter((i) => i !== id);
        }
        return [...prev, id];
      });
    }
  };

  const handleConfirm = () => {
    selectColleges(selectedIds);
    if (typeof window !== "undefined") {
      localStorage.setItem("college_data", JSON.stringify(colleges.filter(c => selectedIds.includes(c.id))));
    }
    if (onComplete) {
      onComplete();
    } else {
      router.push("/application/summary");
    }
  };

  const selectedCount = selectedIds.length;

  return (
    <div className="space-y-6">
      {mode === "multiple" && (
        <div className="sticky top-20 z-10 rounded-xl border border-primary-200 bg-primary-50/80 backdrop-blur-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                <GraduationCap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">{selectedCount} College{selectedCount !== 1 ? "s" : ""} Selected</p>
                <p className="text-sm text-muted-foreground">Total application fee: ₹{selectedCount * 500 + 99}</p>
              </div>
            </div>
            <Button onClick={handleConfirm} disabled={selectedCount === 0}>
              Continue ({selectedCount})
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {colleges.map((college) => {
          const isSelected = selectedIds.includes(college.id);
          return (
            <div
              key={college.id}
              onClick={() => handleToggle(college.id)}
              className={`group relative cursor-pointer overflow-hidden rounded-2xl border-2 transition-all duration-300 hover:shadow-lg ${
                isSelected
                  ? "border-primary bg-primary/5 shadow-lg"
                  : "border-border bg-background hover:border-border"
              }`}
            >
              {isSelected && (
                <div className="absolute right-3 top-3 z-10">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
                    <CheckCircle className="h-5 w-5" />
                  </div>
                </div>
              )}

              <div className="relative h-40 overflow-hidden">
                <Image
                  src={college.image}
                  alt={college.name}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <Badge className="bg-background/90 text-foreground backdrop-blur-sm">
                    {college.type}
                  </Badge>
                </div>
              </div>

              <div className="p-4">
                <div className="mb-2 flex items-start justify-between">
                  <h3 className="font-semibold text-foreground line-clamp-1">{college.name}</h3>
                  <div className="flex items-center gap-1 text-amber-500">
                    <Star className="h-4 w-4 fill-current" />
                    <span className="text-sm font-medium">{college.rating}</span>
                  </div>
                </div>

                <div className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span className="line-clamp-1">{college.city}, {college.state}</span>
                </div>

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{college.students.toLocaleString()}+</span>
                  </div>
                  <div className="font-medium text-primary">
                    {college.tuitionFee.domestic}
                  </div>
                </div>

                {mode === "single" && isSelected && (
                  <Button size="sm" className="mt-4 w-full">
                    Select This College
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {mode === "single" && selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2">
          <Button size="lg" onClick={handleConfirm} className="px-8 shadow-xl">
            View Application Summary
          </Button>
        </div>
      )}
    </div>
  );
}
