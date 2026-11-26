"use client";

import { useState, useMemo } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Modal, FormInput } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/components/ui/Toast";
import apiClient from "@/services/apiClient";
import { Loader2 } from "lucide-react";
import { profileCompletionSchema } from "@/lib/schemas";
import { Country, State, City } from "country-state-city";
import { CustomDropdown } from "@/components/common/CustomDropdown";

interface ProfileCompletionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProfileCompletionModal({ isOpen, onClose }: ProfileCompletionModalProps) {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const { control, handleSubmit, reset, watch, setValue } = useForm({
    resolver: zodResolver(profileCompletionSchema),
    mode: "onChange",
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      dateOfBirth: "",
      fatherName: "",
      motherName: "",
      address: "",
      country: "IN",
      state: "",
      district: "",
      city: "",
      guardianPhone: "",
      aadharNumber: "",
    },
  });

  const watchedCountry = watch("country");
  const watchedState = watch("state");

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(() => watchedCountry ? State.getStatesOfCountry(watchedCountry) : [], [watchedCountry]);
  const cities = useMemo(() => watchedCountry && watchedState ? City.getCitiesOfState(watchedCountry, watchedState) : [], [watchedCountry, watchedState]);

  const onSubmit = async (data: {
    name: string;
    email: string;
    dateOfBirth?: string;
    fatherName: string;
    motherName: string;
    address?: string;
    country: string;
    state: string;
    district: string;
    city: string;
    guardianPhone: string;
    aadharNumber?: string;
  }) => {
    setLoading(true);
    try {
      // Persist to backend database
      await apiClient.put("/student/profile", {
        name: data.name,
        dateOfBirth: data.dateOfBirth || undefined,
        address: {
          street: data.address,
          city: data.city,
          state: data.state,
          district: data.district,
          country: data.country
        },
      });

      // Update local state and current_user in localStorage
      updateUser({
        name: data.name,
        email: data.email,
        dateOfBirth: data.dateOfBirth || undefined,
        fatherName: data.fatherName,
        motherName: data.motherName,
        address: data.address || undefined,
        district: data.district,
        guardianPhone: data.guardianPhone,
        aadharNumber: data.aadharNumber || undefined,
        profileCompleted: true,
      });

      showToast("Profile completed successfully!", "success");
      onClose();
      reset();
    } catch (err: any) {
      console.error("Failed to complete profile on backend:", err);
      showToast(err.response?.data?.message || "Failed to complete profile. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={() => {}} title="Complete Your Profile" size="lg">
      <p className="mb-6 text-sm text-muted-foreground">
        Please complete your profile to proceed with the application. This is a one-time process.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Controller
            name="name"
            control={control}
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
            render={({ field, fieldState }) => (
              <FormInput
                label="Email"
                type="email"
                placeholder="Enter your email"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                required
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="dateOfBirth"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Date of Birth"
                type="date"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="fatherName"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Father's Name"
                placeholder="Enter father's name"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                required
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="motherName"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Mother's Name"
                placeholder="Enter mother's name"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                required
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="guardianPhone"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Guardian Phone"
                type="tel"
                placeholder="10-digit phone number"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 10))}
                required
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="aadharNumber"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Aadhar Number"
                type="tel"
                placeholder="12-digit Aadhar"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value.replace(/\D/g, "").slice(0, 12))}
                error={fieldState.error?.message}
              />
            )}
          />
          <Controller
            name="country"
            control={control}
            render={({ field, fieldState }) => (
              <div className="space-y-1.5">
                <label className="mb-2 block text-sm font-medium text-foreground">
                  Country <span className="text-red-500">*</span>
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
                {fieldState.error?.message && <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>}
              </div>
            )}
          />
          <Controller
            name="state"
            control={control}
            render={({ field, fieldState }) => (
              <div className="space-y-1.5">
                <label className="mb-2 block text-sm font-medium text-foreground">
                  State <span className="text-red-500">*</span>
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
                {fieldState.error?.message && <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>}
              </div>
            )}
          />
          <Controller
            name="district"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="District"
                placeholder="Enter your district"
                value={field.value || ""}
                onChange={(e) => field.onChange(e.target.value)}
                required
                error={fieldState.error?.message}
                disabled={!watchedState}
              />
            )}
          />
          <Controller
            name="city"
            control={control}
            render={({ field, fieldState }) => (
              <div className="space-y-1.5">
                <label className="mb-2 block text-sm font-medium text-foreground">
                  City <span className="text-red-500">*</span>
                </label>
                <CustomDropdown
                  value={field.value}
                  onChange={(val) => field.onChange(val)}
                  options={cities.map((c) => c.name)}
                  placeholder="Select City"
                  disabled={!watchedState}
                />
                {fieldState.error?.message && <p className="mt-1 text-sm text-red-500">{fieldState.error.message}</p>}
              </div>
            )}
          />
          <Controller
            name="address"
            control={control}
            render={({ field, fieldState }) => (
              <FormInput
                label="Street Address"
                placeholder="Enter street address / landmark"
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                error={fieldState.error?.message}
              />
            )}
          />
        </div>
        <div className="flex justify-end gap-3 pt-4">
          <Button type="button" variant="outline" onClick={onClose}>
            Skip
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : "Save & Continue"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
