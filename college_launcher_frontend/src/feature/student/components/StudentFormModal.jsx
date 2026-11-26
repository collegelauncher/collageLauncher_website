"use client";

import React, { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useUpdateStudent } from "../hooks/useStudent";
import Input from "@/shared/components/ui/Input";
import Button from "@/shared/components/ui/Button";
import Card from "@/shared/components/ui/Card";
import { RiCloseLine, RiUserLine, RiMailLine, RiPhoneLine, RiMapPinLine, RiCalendarLine, RiPriceTagLine } from "react-icons/ri";
import { Country, State, City } from "country-state-city";
import CustomSearchableDropdown from "@/shared/components/ui/CustomSearchableDropdown";

const studentSchema = z.object({
  gender: z.enum(["male", "female", "other"]).optional(),
  dateOfBirth: z.string().optional(),
  address: z.object({
    city: z.string().optional(),
    state: z.string().optional(),
    country: z.string().optional(),
    pincode: z.string().optional()
  }).optional(),
  preferences: z.object({
    courseInterest: z.array(z.string()).optional(),
    budget: z.object({
      min: z.number().optional(),
      max: z.number().optional()
    }).optional()
  }).optional()
});

const StudentFormModal = ({ isOpen, onClose, initialData = null }) => {
  const updateMutation = useUpdateStudent();
  const { register, handleSubmit, formState: { errors }, setValue, reset, watch } = useForm({
    resolver: zodResolver(studentSchema)
  });

  const watchedCountry = watch("address.country");
  const watchedState = watch("address.state");

  const countries = useMemo(() => Country.getAllCountries(), []);
  
  const selectedCountryObj = useMemo(() => {
    if (!watchedCountry) return null;
    return (
      countries.find((c) => c.isoCode === watchedCountry) ||
      countries.find((c) => c.name.toLowerCase() === watchedCountry.toLowerCase())
    );
  }, [countries, watchedCountry]);

  const states = useMemo(() => {
    return selectedCountryObj ? State.getStatesOfCountry(selectedCountryObj.isoCode) : [];
  }, [selectedCountryObj]);

  const selectedStateObj = useMemo(() => {
    if (!watchedState || !selectedCountryObj) return null;
    return (
      states.find((s) => s.isoCode === watchedState) ||
      states.find((s) => s.name.toLowerCase() === watchedState.toLowerCase())
    );
  }, [states, watchedState, selectedCountryObj]);

  const cities = useMemo(() => {
    return selectedCountryObj && selectedStateObj
      ? City.getCitiesOfState(selectedCountryObj.isoCode, selectedStateObj.isoCode)
      : [];
  }, [selectedCountryObj, selectedStateObj]);

  useEffect(() => {
    if (initialData) {
      setValue("gender", initialData.gender);
      setValue("dateOfBirth", initialData.dateOfBirth?.split('T')[0]);
      setValue("address.city", initialData.address?.city || "");
      setValue("address.state", initialData.address?.state || "");
      setValue("address.country", initialData.address?.country || "");
      setValue("address.pincode", initialData.address?.pincode || "");
    } else {
      reset({});
    }
  }, [initialData, setValue, reset]);

  if (!isOpen) return null;

  const onSubmit = (data) => {
    updateMutation.mutate({ id: initialData._id, data }, {
      onSuccess: () => onClose()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-950/40 backdrop-blur-sm">
      <Card className="w-full max-w-lg p-0 overflow-hidden shadow-2xl border-none">
        <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-white">
          <div>
            <h2 className="text-xl font-black text-gray-900">Edit Student Profile</h2>
            <p className="text-xs text-gray-500 font-medium mt-1">
              {initialData?.userId?.name}
            </p>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
            <RiCloseLine className="text-2xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 bg-gray-50/30 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium text-gray-700 block">Gender</label>
              <select {...register("gender")} className="w-full bg-white border border-gray-300 rounded-md px-3 py-2">
                <option value="">Select Gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </div>
            <Input 
              label="Date of Birth" 
              type="date"
              icon={RiCalendarLine}
              {...register("dateOfBirth")}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CustomSearchableDropdown
              label="Country"
              value={selectedCountryObj?.name || ""}
              onChange={(val) => {
                const matched = countries.find((c) => c.name === val);
                setValue("address.country", matched?.isoCode || "");
                setValue("address.state", "");
                setValue("address.city", "");
              }}
              options={countries.map((c) => c.name)}
              placeholder="Select Country"
            />
            <CustomSearchableDropdown
              label="State"
              value={selectedStateObj?.name || ""}
              onChange={(val) => {
                const matched = states.find((s) => s.name === val);
                setValue("address.state", matched?.isoCode || "");
                setValue("address.city", "");
              }}
              options={states.map((s) => s.name)}
              placeholder="Select State"
              disabled={!watchedCountry}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <CustomSearchableDropdown
              label="City"
              value={watchedState && selectedStateObj ? (watch("address.city") || "") : ""}
              onChange={(val) => {
                setValue("address.city", val);
              }}
              options={cities.map((c) => c.name)}
              placeholder="Select City"
              disabled={!watchedState}
            />
            <Input 
              label="Pincode" 
              placeholder="400001" 
              {...register("address.pincode")}
            />
          </div>

          <div className="pt-4">
            <Button type="submit" loading={updateMutation.isPending} className="w-full shadow-lg shadow-blue-100">
              Save Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default StudentFormModal;