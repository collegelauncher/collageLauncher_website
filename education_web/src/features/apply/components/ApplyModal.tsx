"use client";

import { useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, FormInput } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { Loader2, Send } from "lucide-react";
import { applyFormSchema } from "@/lib/schemas";
import { Country, State, City } from "country-state-city";
import { CustomDropdown } from "@/components/common/CustomDropdown";

interface ApplyModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "college" | "course" | "counseling";
  collegeName?: string;
  courseName?: string;
}

const COURSE_OPTIONS = [
  { value: "btech", label: "B.Tech (Engineering)" },
  { value: "mba", label: "MBA" },
  { value: "bca", label: "BCA" },
  { value: "bba", label: "BBA" },
  { value: "mbbs", label: "MBBS" },
  { value: "bds", label: "BDS" },
  { value: "bpharm", label: "B.Pharma" },
  { value: "mca", label: "MCA" },
  { value: "mtech", label: "M.Tech" },
  { value: "other", label: "Other" },
];

const LOCATION_OPTIONS = [
  { value: "delhi", label: "Delhi/NCR" },
  { value: "mumbai", label: "Mumbai" },
  { value: "bangalore", label: "Bangalore" },
  { value: "hyderabad", label: "Hyderabad" },
  { value: "chennai", label: "Chennai" },
  { value: "pune", label: "Pune" },
  { value: "kolkata", label: "Kolkata" },
  { value: "jaipur", label: "Jaipur" },
  { value: "other", label: "Other" },
];

export function ApplyModal({ isOpen, onClose, type, collegeName, courseName }: ApplyModalProps) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, reset, watch, setValue } = useForm({
    resolver: zodResolver(applyFormSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      course: "",
      country: "IN",
      state: "",
      city: "",
      location: "",
      marks: "",
      message: "",
    },
  });

  const watchedCountry = watch("country");
  const watchedState = watch("state");

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(() => watchedCountry ? State.getStatesOfCountry(watchedCountry) : [], [watchedCountry]);
  const cities = useMemo(() => watchedCountry && watchedState ? City.getCitiesOfState(watchedCountry, watchedState) : [], [watchedCountry, watchedState]);

  const onSubmit = async (data: any) => {
    setLoading(true);
    const countryName = countries.find((c) => c.isoCode === data.country)?.name || "";
    const stateName = states.find((s) => s.isoCode === data.state)?.name || "";
    const fullLocation = `${data.city}, ${stateName}, ${countryName}`.trim();
    console.log("Submitting location:", fullLocation);
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    showToast("Application submitted successfully! Our team will contact you shortly.", "success");
    onClose();
    reset();
  };

  const getTitle = () => {
    switch (type) {
      case "college":
        return collegeName ? `Apply for ${collegeName}` : "Apply for College";
      case "course":
        return courseName ? `Enroll in ${courseName}` : "Enroll in Course";
      default:
        return "Book Free Counseling";
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={getTitle()} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Controller
            name="fullName"
            control={control}
            rules={{ required: "Full name is required" }}
            render={({ field, fieldState }) => (
              <FormInput
                label="Full Name"
                placeholder="Enter your full name"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                required
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="email"
            control={control}
            rules={{ required: "Email is required" }}
            render={({ field, fieldState }) => (
              <FormInput
                label="Email"
                type="email"
                placeholder="your@email.com"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                required
                error={fieldState.error?.message}
              />
            )}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-1">
          <Controller
            name="phone"
            control={control}
            rules={{ required: "Phone is required" }}
            render={({ field, fieldState }) => (
              <FormInput
                label="Mobile Number"
                type="tel"
                placeholder="+91 9690011122"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                required
                error={fieldState.error?.message}
              />
            )}
          />
        </div>

        <div className="grid gap-3 grid-cols-1 sm:grid-cols-3">
          <Controller
            name="country"
            control={control}
            render={({ field }) => (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground block">
                  Country
                </label>
                <CustomDropdown
                  value={countries.find((c) => c.isoCode === field.value)?.name || ""}
                  onChange={(val) => {
                    const selected = countries.find((c) => c.name === val);
                    const code = selected?.isoCode || "";
                    field.onChange(code);
                    setValue("state", "");
                    setValue("city", "");
                  }}
                  options={countries.map((c) => c.name)}
                  placeholder="Select Country"
                />
              </div>
            )}
          />
          <Controller
            name="state"
            control={control}
            render={({ field }) => (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground block">
                  State
                </label>
                <CustomDropdown
                  value={states.find((s) => s.isoCode === field.value)?.name || ""}
                  onChange={(val) => {
                    const selected = states.find((s) => s.name === val);
                    const code = selected?.isoCode || "";
                    field.onChange(code);
                    setValue("city", "");
                  }}
                  options={states.map((s) => s.name)}
                  placeholder="Select State"
                  disabled={!watchedCountry}
                />
              </div>
            )}
          />
          <Controller
            name="city"
            control={control}
            render={({ field }) => (
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground block">
                  City
                </label>
                <CustomDropdown
                  value={field.value || ""}
                  onChange={(val) => field.onChange(val)}
                  options={cities.map((c) => c.name)}
                  placeholder="Select City"
                  disabled={!watchedState}
                />
              </div>
            )}
          />
        </div>

        {type !== "counseling" && (
          <Controller
            name="course"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Course Interested"
                type="select"
                options={COURSE_OPTIONS}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                placeholder="Select course"
                required
                error={fieldState.error?.message}
              />
            )}
          />
        )}

        {type !== "counseling" && (
          <Controller
            name="marks"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="12th Marks (%)"
                type="text"
                placeholder="e.g., 85% or 450/500"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                error={fieldState.error?.message}
              />
            )}
          />
        )}

        <Controller
          name="message"
          control={control}
          render={({ field, fieldState }) => (
            <FormInput
              label="Any Message (Optional)"
              type="textarea"
              placeholder="Tell us more about your requirements..."
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              rows={2}
              error={fieldState.error?.message}
            />
          )}
        />

        <div className="pt-2">
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Send className="mr-2 h-5 w-5" />
                Submit Application
              </>
            )}
          </Button>
        </div>

        <p className="text-center text-xs text-gray-500">
          By submitting, you agree to our Terms & Privacy Policy. Our counselors will contact you within 24 hours.
        </p>
      </form>
    </Modal>
  );
}
