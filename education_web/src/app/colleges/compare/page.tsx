"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { X, ArrowLeft } from "lucide-react";
import { useColleges } from "@/features/colleges/hooks/useColleges";
import { useCollegeCompare } from "@/features/colleges/components/CollegeCompare";
import type { MappedCollege } from "@/features/colleges/hooks/useColleges";

function CompareSkeleton() {
  return (
    <div className="min-h-screen bg-secondary flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin rounded-full h-12 w-12 border-[3px] border-border border-t-primary" />
        <p className="text-sm font-medium text-muted-foreground animate-pulse">Loading comparison...</p>
      </div>
    </div>
  );
}

function ComparePageContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { colleges, isLoading } = useColleges();
  const [comparedColleges, setComparedColleges] = useState<MappedCollege[]>([]);
  const { removeCollege, clearCompare } = useCollegeCompare();

  const loadColleges = useCallback(() => {
    const idsParam = searchParams.get("ids");
    if (!idsParam || !colleges.length) {
      setComparedColleges([]);
      return;
    }

    const selectedIds = idsParam
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    // Match by numeric id OR by _id (MongoDB ObjectId string)
    const matched = colleges.filter((c) =>
      selectedIds.includes(String(c.id)) ||
      (c._id && selectedIds.includes(c._id))
    ) as MappedCollege[];

    setComparedColleges(matched);
  }, [searchParams, colleges]);

  useEffect(() => {
    loadColleges();
  }, [loadColleges]);

  const handleRemove = (collegeId: number) => {
    removeCollege(collegeId);
    const updated = comparedColleges.filter((c) => c.id !== collegeId);
    const newIds = updated.map((c) => c.id).join(",");
    if (updated.length > 0) {
      router.push(`/colleges/compare?ids=${newIds}`);
    } else {
      router.push("/colleges");
    }
  };

  const handleClearAll = () => {
    clearCompare();
    router.push("/colleges");
  };

  if (isLoading) return <CompareSkeleton />;

  if (comparedColleges.length === 0) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-3xl font-bold text-foreground mb-4">Compare Colleges</h1>
          <p className="text-muted-foreground mb-8">Select at least 2 colleges to compare side by side.</p>
          <Link href="/colleges">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Browse Colleges
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  if (comparedColleges.length === 1) {
    return (
      <div className="min-h-screen bg-secondary flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-3xl font-bold text-foreground mb-4">Compare Colleges</h1>
          <p className="text-muted-foreground mb-8">👉 Please select at least 2 colleges to compare</p>
          <Link href="/colleges">
            <Button variant="outline">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Browse Colleges
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const comparisonFields = [
    { key: "name", label: "College Name" },
    { key: "location", label: "Location" },
    { key: "type", label: "Type" },
    { key: "website", label: "Official Website" },
    { key: "affiliatedUniversity", label: "Affiliation" },
    { key: "accreditation", label: "Accreditation", isArray: true },
    { key: "rating", label: "Rating" },
    { key: "tuitionFee", label: "Fees" },
    { key: "courses", label: "Courses" },
    { key: "students", label: "Students" },
    { key: "category", label: "Category" },
    { key: "ranking", label: "NIRF Ranking" },
    { key: "highlights", label: "Highlights", isArray: true },
  ];

  const formatValue = (value: any, field: any): React.ReactNode => {
    if (value === null || value === undefined || value === "") return "-";

    if (field.key === "website" && value) {
      const url = String(value).startsWith("http") ? String(value) : `https://${value}`;
      return (
        <a href={url} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline font-semibold break-all text-xs inline-flex items-center gap-1">
          Visit Site ↗
        </a>
      );
    }

    if (field.key === "students") {
      const n = Number(value);
      if (isNaN(n) || n === 0) return "-";
      return n > 999 ? `${(n / 1000).toFixed(1)}K` : String(n);
    }

    if (field.key === "rating") {
      const r = Number(value);
      if (isNaN(r) || r === 0) return "-";
      return `⭐ ${r.toFixed(1)}`;
    }
    
    if (field.key === "ranking") {
      const r = Number(value);
      if (isNaN(r) || r === 0) return "-";
      return `#${r}`;
    }

    if (field.key === "tuitionFee") {
      return typeof value === "object" ? (value.domestic || "-") : String(value);
    }

    if (field.isArray && Array.isArray(value)) {
      return (
        <div className="flex flex-wrap gap-1 justify-center">
          {value.slice(0, 3).map((item: string, idx: number) => (
            <span key={idx} className="px-2 py-1 bg-secondary text-muted-foreground rounded text-xs">
              {item}
            </span>
          ))}
          {value.length > 3 && (
            <span className="text-xs text-muted-foreground">+{value.length - 3}</span>
          )}
        </div>
      );
    }

    return String(value);
  };

  return (
    <div className="min-h-screen bg-secondary">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 mb-6">
          <h1 className="text-3xl font-bold text-foreground">Compare Colleges</h1>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleClearAll}>
              <X className="h-4 w-4 mr-2" />
              Clear All
            </Button>
            <Link href="/colleges">
              <Button variant="outline">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Add More
              </Button>
            </Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="inline-block min-w-full bg-background rounded-xl shadow-sm border">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="px-6 py-4 text-left text-sm font-semibold text-foreground bg-secondary w-48">
                    Features
                  </th>
                  {comparedColleges.map((college) => (
                    <th key={college.id} className="px-6 py-4 text-center min-w-[200px]">
                      <div className="flex flex-col items-center gap-2">
                        <Image
                          src={college.image || "/placeholder.jpg"}
                          alt={college.name}
                          width={64}
                          height={64}
                          className="w-16 h-16 rounded-full object-cover border-2 border-border"
                        />
                        <span className="font-medium text-sm line-clamp-2">{college.name}</span>
                        <button
                          onClick={() => handleRemove(college.id)}
                          className="text-muted-foreground hover:text-red-500 transition-colors"
                          aria-label={`Remove ${college.name} from comparison`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonFields.map((field) => (
                  <tr key={field.key} className="border-b last:border-b-0 hover:bg-secondary/50">
                    <td className="px-6 py-4 text-sm font-medium text-foreground bg-secondary/50">
                      {field.label}
                    </td>
                    {comparedColleges.map((college) => (
                      <td
                        key={college.id}
                        className="px-6 py-4 text-sm text-muted-foreground text-center align-top"
                      >
                        {formatValue((college as any)[field.key], field)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Compare up to 3 colleges side-by-side. Click "Add More" to include additional colleges.
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<CompareSkeleton />}>
      <ComparePageContent />
    </Suspense>
  );
}
