"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/shared/Card";
import { PageHeader } from "@/components/shared/PageHeader";
import { Textarea } from "@/components/ui/Textarea";
import { useToast } from "@/components/ui/Toast";
import { useAuth } from "@/context/AuthContext";
import { collegeService } from "@/services/college.service";
import { Star, Send, Building2, MessageCircle, Award, Loader2, AlertCircle } from "lucide-react";

const reviewFormSchema = z.object({
  collegeId: z.string().min(1, "Please select a college"),
  comment: z.string().min(10, "Review must be at least 10 characters long"),
  rating: z.number().min(1, "Please select a rating").max(5),
});

type ReviewFormData = z.infer<typeof reviewFormSchema>;

export default function WriteReviewPage() {
  const [hoveredStar, setHoveredStar] = useState(0);
  const { isAuthenticated, user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const queryClient = useQueryClient();

  // 1. Fetch colleges list using useQuery
  const { data: collegesRes, isLoading: isCollegesLoading } = useQuery({
    queryKey: ["public-colleges-list"],
    queryFn: () => collegeService.getColleges({ limit: 1000 }),
    enabled: isAuthenticated,
  });

  const colleges = collegesRes?.data?.data || [];

  // 2. Setup React Hook Form
  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<ReviewFormData>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      collegeId: "",
      comment: "",
      rating: 0,
    },
  });

  const rating = watch("rating");

  // 3. Setup TanStack Mutation
  const mutation = useMutation({
    mutationFn: (data: ReviewFormData) =>
      collegeService.submitReview(data.collegeId, data.rating, data.comment),
    onSuccess: () => {
      showToast("Review submitted successfully!", "success");
      queryClient.invalidateQueries({ queryKey: ["public-colleges-list"] });
      queryClient.invalidateQueries({ queryKey: ["college-detail"] });
      reset();
      setValue("rating", 0);
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || "Failed to submit review", "error");
    },
  });

  const onSubmit = (data: ReviewFormData) => {
    if (!isAuthenticated || user?.role !== "student") {
      showToast("Only students can write college reviews", "error");
      return;
    }
    mutation.mutate(data);
  };

  return (
    <>
      <PageHeader
        title="Write a Review"
        subtitle="Share your experience and help other students make informed decisions"
        breadcrumbs={[{ label: "Write Review" }]}
      />

      <main className="min-h-screen bg-secondary py-12">
        <Container>
          <div className="max-w-2xl mx-auto">
            {!isAuthenticated || user?.role !== "student" ? (
              <Card className="p-8 text-center">
                <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-foreground mb-2">Student Authentication Required</h3>
                <p className="text-muted-foreground mb-6">
                  You must be logged in as a student to write a review for a college.
                </p>
                <Button onClick={() => router.push("/login")} className="rounded-full">
                  Go to Login Page
                </Button>
              </Card>
            ) : (
              <Card className="p-8">
                <div className="text-center mb-8">
                  <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-accent-light text-accent-hover mb-4">
                    <MessageCircle className="h-8 w-8" />
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">Share Your Experience</h2>
                  <p className="text-muted-foreground">
                    Your honest review helps thousands of students choose the right college.
                  </p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                  {/* College Selection */}
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Select College *
                    </label>
                    <div className="relative">
                      <Building2 className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Controller
                        control={control}
                        name="collegeId"
                        render={({ field }) => (
                          <select
                            {...field}
                            disabled={isCollegesLoading || mutation.isPending}
                            className="w-full h-12 pl-12 pr-4 rounded-xl border border-border bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all appearance-none"
                          >
                            <option value="">
                              {isCollegesLoading ? "Loading colleges..." : "Select a College"}
                            </option>
                            {colleges.map((c: any) => (
                              <option key={c._id} value={c._id}>
                                {c.name} ({c.location?.city || c.city})
                              </option>
                            ))}
                          </select>
                        )}
                      />
                    </div>
                    {errors.collegeId && (
                      <p className="text-xs text-red-500 mt-1">{errors.collegeId.message}</p>
                    )}
                  </div>

                  {/* Rating */}
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Overall Rating *
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          disabled={mutation.isPending}
                          onClick={() => setValue("rating", star, { shouldValidate: true })}
                          onMouseEnter={() => setHoveredStar(star)}
                          onMouseLeave={() => setHoveredStar(0)}
                          className="p-1 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-8 w-8 ${
                              star <= (hoveredStar || rating)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-muted-foreground"
                            }`}
                          />
                        </button>
                      ))}
                      <span className="ml-3 text-muted-foreground">
                        {rating > 0 ? `${rating}.0 / 5.0` : "Select rating"}
                      </span>
                    </div>
                    {errors.rating && (
                      <p className="text-xs text-red-500 mt-1">{errors.rating.message}</p>
                    )}
                  </div>

                  {/* Review Content */}
                  <div>
                    <label className="block text-sm font-semibold text-foreground mb-2">
                      Your Review *
                    </label>
                    <Controller
                      control={control}
                      name="comment"
                      render={({ field }) => (
                        <Textarea
                          {...field}
                          disabled={mutation.isPending}
                          placeholder="Share details about academics, faculty, infrastructure, placements, campus life..."
                          rows={6}
                          className="resize-none"
                        />
                      )}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Minimum 10 characters. Be honest and constructive.
                    </p>
                    {errors.comment && (
                      <p className="text-xs text-red-500 mt-1">{errors.comment.message}</p>
                    )}
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full rounded-full h-12 bg-accent hover:bg-accent-hover"
                    disabled={rating === 0 || mutation.isPending}
                  >
                    {mutation.isPending ? (
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="mr-2 h-5 w-5" />
                    )}
                    Submit Review
                  </Button>

                  <p className="text-xs text-center text-muted-foreground">
                    By submitting, you agree to our Review Guidelines. Reviews are published directly on College profiles.
                  </p>
                </form>
              </Card>
            )}

            {/* Guidelines Card */}
            <Card className="p-6 mt-6">
              <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
                <Award className="h-5 w-5 text-accent" />
                Review Guidelines
              </h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                  <span>Be honest and based on personal experience</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                  <span>Provide specific details (academics, placements, campus)</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                  <span>Avoid offensive language or personal attacks</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-green-500 mt-2 shrink-0" />
                  <span>Do not share personal contact information</span>
                </li>
              </ul>
            </Card>
          </div>
        </Container>
      </main>
    </>
  );
}
