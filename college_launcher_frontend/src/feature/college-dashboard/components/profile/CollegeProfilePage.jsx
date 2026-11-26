"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Country, State, City } from "country-state-city";
import CustomSearchableDropdown from "@/shared/components/ui/CustomSearchableDropdown";
import { 
  useCollegeProfile, 
  useUpdateCollegeProfile, 
  useUploadCollegeLogo, 
  useUploadCollegeBanner 
} from "../../hooks/useCollegeProfile";
import { toast } from "react-hot-toast";
import { 
  RiEditLine, 
  RiSaveLine, 
  RiCloseLine, 
  RiUploadCloud2Line, 
  RiGlobalLine, 
  RiBuilding4Line, 
  RiMapPinLine, 
  RiAwardLine, 
  RiBriefcaseLine 
} from "react-icons/ri";

const CollegeProfilePage = () => {
  const { data: profileData, isLoading } = useCollegeProfile();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateCollegeProfile();
  const { mutate: uploadLogo, isPending: isUploadingLogo } = useUploadCollegeLogo();
  const { mutate: uploadBanner, isPending: isUploadingBanner } = useUploadCollegeBanner();

  const profile = profileData?.profile || profileData?.data || profileData;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    website: "",
    description: "",
    type: "private",
    establishedYear: "",
    affiliatedUniversity: "",
    accreditation: "",
    ranking: "",
    nirfRanking: "",
    placementPercentage: "",
    averagePackage: "",
    topRecruiters: "",
    location_street: "",
    location_city: "",
    location_state: "",
    location_pincode: "",
    location_country: "",
  });

  // Populate form fields when profile data is fetched
  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        website: profile.website || "",
        description: profile.description || "",
        type: profile.type || "private",
        establishedYear: profile.establishedYear || "",
        affiliatedUniversity: profile.affiliatedUniversity || "",
        accreditation: Array.isArray(profile.accreditation) ? profile.accreditation.join(", ") : profile.accreditation || "",
        ranking: profile.ranking || "",
        nirfRanking: profile.nirfRanking || "",
        placementPercentage: profile.placementPercentage || "",
        averagePackage: profile.averagePackage || "",
        topRecruiters: Array.isArray(profile.topRecruiters) ? profile.topRecruiters.join(", ") : profile.topRecruiters || "",
        location_street: profile.location?.street || "",
        location_city: profile.location?.city || "",
        location_state: profile.location?.state || "",
        location_pincode: profile.location?.pincode || "",
        location_country: profile.location?.country || "India",
      });
    }
  }, [profile, isEditing]);

  const countries = useMemo(() => Country.getAllCountries(), []);

  const selectedCountryObj = useMemo(() => {
    if (!formData.location_country) return null;
    return (
      countries.find((c) => c.isoCode === formData.location_country) ||
      countries.find((c) => c.name.toLowerCase() === formData.location_country.toLowerCase())
    );
  }, [countries, formData.location_country]);

  const states = useMemo(() => {
    return selectedCountryObj ? State.getStatesOfCountry(selectedCountryObj.isoCode) : [];
  }, [selectedCountryObj]);

  const selectedStateObj = useMemo(() => {
    if (!formData.location_state || !selectedCountryObj) return null;
    return (
      states.find((s) => s.isoCode === formData.location_state) ||
      states.find((s) => s.name.toLowerCase() === formData.location_state.toLowerCase())
    );
  }, [states, formData.location_state, selectedCountryObj]);

  const cities = useMemo(() => {
    return selectedCountryObj && selectedStateObj
      ? City.getCitiesOfState(selectedCountryObj.isoCode, selectedStateObj.isoCode)
      : [];
  }, [selectedCountryObj, selectedStateObj]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("logo", file);

    uploadLogo(fd, {
      onSuccess: () => {
        toast.success("Logo uploaded successfully!");
      },
      onError: (err) => {
        console.error("Logo upload failed:", err);
        toast.error("Failed to upload logo. Please try again.");
      }
    });
  };

  const handleBannerUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fd = new FormData();
    fd.append("banner", file);

    uploadBanner(fd, {
      onSuccess: () => {
        toast.success("Banner image uploaded successfully!");
      },
      onError: (err) => {
        console.error("Banner upload failed:", err);
        toast.error("Failed to upload banner image. Please try again.");
      }
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      ...formData,
      establishedYear: formData.establishedYear ? parseInt(formData.establishedYear, 10) : undefined,
      ranking: formData.ranking ? parseInt(formData.ranking, 10) : undefined,
      nirfRanking: formData.nirfRanking ? parseInt(formData.nirfRanking, 10) : undefined,
      placementPercentage: formData.placementPercentage ? parseFloat(formData.placementPercentage) : undefined,
      averagePackage: formData.averagePackage ? parseFloat(formData.averagePackage) : undefined,
      accreditation: formData.accreditation ? formData.accreditation.split(",").map(a => a.trim()).filter(Boolean) : [],
      topRecruiters: formData.topRecruiters ? formData.topRecruiters.split(",").map(r => r.trim()).filter(Boolean) : [],
      location: {
        street: formData.location_street,
        city: formData.location_city,
        state: formData.location_state,
        pincode: formData.location_pincode,
        country: formData.location_country
      }
    };

    delete payload.location_street;
    delete payload.location_city;
    delete payload.location_state;
    delete payload.location_pincode;
    delete payload.location_country;

    updateProfile(payload, {
      onSuccess: () => {
        toast.success("Profile updated successfully!");
        setIsEditing(false);
      },
      onError: (err) => {
        console.error("Profile update failed:", err);
        toast.error(err?.response?.data?.message || "Failed to update profile details.");
      }
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-12 bg-gray-200 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 font-semibold">No profile data available. Contact administration.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight flex items-center gap-2">
            <RiBuilding4Line className="text-blue-600 animate-pulse" /> College Profile
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Manage your college catalog settings, credentials, and listing assets
          </p>
        </div>
        {!isEditing ? (
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg shadow-sm transition-all hover:shadow"
          >
            <RiEditLine className="text-lg" /> Edit Profile
          </button>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => setIsEditing(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-all"
            >
              <RiCloseLine className="text-lg" /> Cancel
            </button>
            <button
              onClick={handleSubmit}
              disabled={isUpdating}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold rounded-lg transition-all"
            >
              <RiSaveLine className="text-lg" /> {isUpdating ? "Saving..." : "Save Details"}
            </button>
          </div>
        )}
      </div>

      {/* Asset Upload Section (Banner and Logo) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Banner image uploader */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4">
          <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Banner Image</label>
          <div className="relative h-48 w-full rounded-xl overflow-hidden bg-gray-100 border border-gray-200 group flex items-center justify-center">
            {profile.bannerImage ? (
              <>
                <img src={profile.bannerImage} alt="College Banner" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none" />
              </>
            ) : (
              <div className="text-center text-gray-400">
                <RiUploadCloud2Line className="text-4xl mx-auto mb-2" />
                <p className="text-xs font-semibold">No banner image uploaded</p>
              </div>
            )}
            
            <label className="absolute bottom-4 right-4 bg-white/95 backdrop-blur hover:bg-white border border-gray-200 shadow-md rounded-lg px-3 py-1.5 text-xs font-bold text-gray-800 cursor-pointer transition-all flex items-center gap-1.5">
              <RiUploadCloud2Line className="text-base text-blue-600" />
              {isUploadingBanner ? "Uploading..." : "Upload Banner"}
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleBannerUpload} 
                disabled={isUploadingBanner}
                className="hidden" 
              />
            </label>
          </div>
        </div>

        {/* Logo uploader */}
        <div className="bg-white rounded-xl border border-gray-100 p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">College Logo</label>
            <div className="flex items-center gap-5 mt-4">
              <div className="h-24 w-24 rounded-2xl border border-gray-100 shadow bg-gray-50 overflow-hidden flex items-center justify-center shrink-0">
                {profile.logo ? (
                  <img src={profile.logo} alt="College Logo" className="h-full w-full object-contain p-2" />
                ) : (
                  <RiBuilding4Line className="text-4xl text-gray-300" />
                )}
              </div>
              <div className="space-y-2.5">
                <p className="text-xs text-gray-500 font-medium leading-relaxed">
                  Recommended size: 250x250 pixels. Supports PNG, JPG, or WEBP.
                </p>
                <label className="inline-flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 shadow-sm rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer transition-all">
                  <RiUploadCloud2Line className="text-base" />
                  {isUploadingLogo ? "Uploading..." : "Select Logo"}
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleLogoUpload} 
                    disabled={isUploadingLogo}
                    className="hidden" 
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Details Workspace */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {!isEditing ? (
          /* DISPLAY MODE */
          <div className="p-6 space-y-8">
            {/* Row 1: Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
                <RiGlobalLine className="text-blue-600" /> Basic Credentials
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">College Name</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.name || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Official Email</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.email || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Phone Number</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.phone || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Official Website</span>
                  <p className="text-sm text-gray-800 font-bold mt-1 flex items-center gap-1 text-blue-600 hover:underline">
                    {profile.website ? (
                      <a href={profile.website} target="_blank" rel="noopener noreferrer">
                        {profile.website}
                      </a>
                    ) : "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Row 2: Location Info */}
            <div className="space-y-4 pt-4 border-t border-gray-50">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
                <RiMapPinLine className="text-blue-600" /> Campus Location
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                <div className="md:col-span-2">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Street Address</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.location?.street || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">City</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.location?.city || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">State & Pincode</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">
                    {profile.location?.state || "N/A"} {profile.location?.pincode ? `- ${profile.location.pincode}` : ""}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Country</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.location?.country || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Row 3: Accreditations & Rankings */}
            <div className="space-y-4 pt-4 border-t border-gray-50">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
                <RiAwardLine className="text-blue-600" /> Accreditations & Rankings
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Established Year</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.establishedYear || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Affiliated University</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.affiliatedUniversity || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Accreditation Info</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">
                    {Array.isArray(profile.accreditation) ? profile.accreditation.join(", ") : profile.accreditation || "N/A"}
                  </p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Institution Type</span>
                  <p className="text-sm text-gray-800 font-bold mt-1 capitalize">{profile.type || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">General Ranking</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">#{profile.ranking || "N/A"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">NIRF Ranking</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">#{profile.nirfRanking || "N/A"}</p>
                </div>
              </div>
            </div>

            {/* Row 4: Placement Stats */}
            <div className="space-y-4 pt-4 border-t border-gray-50">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
                <RiBriefcaseLine className="text-blue-600" /> Placement Records
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Placement Success %</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">{profile.placementPercentage || "0"}%</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Average Annual Package</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">₹{profile.averagePackage?.toLocaleString() || "N/A"}</p>
                </div>
                <div className="md:col-span-1">
                  <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Top Hiring Partners</span>
                  <p className="text-sm text-gray-800 font-bold mt-1">
                    {Array.isArray(profile.topRecruiters) ? profile.topRecruiters.join(", ") : profile.topRecruiters || "N/A"}
                  </p>
                </div>
              </div>
            </div>

            {/* Row 5: Description */}
            <div className="space-y-4 pt-4 border-t border-gray-50">
              <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">College Description</span>
              <p className="text-sm text-gray-700 leading-relaxed font-semibold">
                {profile.description || "No description provided."}
              </p>
            </div>
          </div>
        ) : (
          /* EDIT MODE FORM */
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-50 pb-2 flex items-center gap-1.5">
                Edit College Details
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">College Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Official Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Phone Number</label>
                  <input
                    type="text"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Website URL</label>
                  <input
                    type="url"
                    name="website"
                    value={formData.website}
                    onChange={handleChange}
                    placeholder="https://example.edu"
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Established Year</label>
                  <input
                    type="number"
                    name="establishedYear"
                    value={formData.establishedYear}
                    onChange={handleChange}
                    placeholder="e.g. 1995"
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Affiliated University</label>
                  <input
                    type="text"
                    name="affiliatedUniversity"
                    value={formData.affiliatedUniversity}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Accreditations (comma-sep)</label>
                  <input
                    type="text"
                    name="accreditation"
                    value={formData.accreditation}
                    onChange={handleChange}
                    placeholder="e.g. NAAC A+, UGC, NBA"
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Institution Type</label>
                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    <option value="government">Government</option>
                    <option value="private">Private</option>
                    <option value="deemed">Deemed</option>
                    <option value="autonomous">Autonomous</option>
                    <option value="central">Central</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">General Ranking</label>
                  <input
                    type="number"
                    name="ranking"
                    value={formData.ranking}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">NIRF Ranking</label>
                  <input
                    type="number"
                    name="nirfRanking"
                    value={formData.nirfRanking}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Placement Success (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    name="placementPercentage"
                    value={formData.placementPercentage}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Average Package (LPA)</label>
                  <input
                    type="number"
                    name="averagePackage"
                    value={formData.averagePackage}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div className="md:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Top Recruiters (comma-sep)</label>
                  <input
                    type="text"
                    name="topRecruiters"
                    value={formData.topRecruiters}
                    onChange={handleChange}
                    placeholder="e.g. Google, Microsoft, Amazon"
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Address Info Fields */}
            <div className="space-y-4 pt-4 border-t border-gray-50">
              <h4 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Campus Location Details</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Street Address</label>
                  <input
                    type="text"
                    name="location_street"
                    value={formData.location_street}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CustomSearchableDropdown
                  label="Country"
                  value={selectedCountryObj?.name || ""}
                  onChange={(val) => {
                    const matched = countries.find((c) => c.name === val);
                    setFormData(prev => ({
                      ...prev,
                      location_country: matched?.isoCode || "",
                      location_state: "",
                      location_city: ""
                    }));
                  }}
                  options={countries.map((c) => c.name)}
                  placeholder="Select Country"
                />
                <CustomSearchableDropdown
                  label="State"
                  value={selectedStateObj?.name || ""}
                  onChange={(val) => {
                    const matched = states.find((s) => s.name === val);
                    setFormData(prev => ({
                      ...prev,
                      location_state: matched?.isoCode || "",
                      location_city: ""
                    }));
                  }}
                  options={states.map((s) => s.name)}
                  placeholder="Select State"
                  disabled={!formData.location_country}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <CustomSearchableDropdown
                  label="City"
                  value={formData.location_state && selectedStateObj ? (formData.location_city || "") : ""}
                  onChange={(val) => {
                    setFormData(prev => ({
                      ...prev,
                      location_city: val
                    }));
                  }}
                  options={cities.map((c) => c.name)}
                  placeholder="Select City"
                  disabled={!formData.location_state}
                />
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Pincode</label>
                  <input
                    type="text"
                    name="location_pincode"
                    value={formData.location_pincode}
                    onChange={handleChange}
                    className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Description Area */}
            <div className="space-y-4 pt-4 border-t border-gray-50">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">College Description / About</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  className="block w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Form Actions Footer */}
            <div className="flex items-center justify-end pt-6 border-t border-gray-100 gap-3">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 text-sm font-semibold rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUpdating}
                className="inline-flex items-center gap-1.5 px-5 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700 transition-colors shadow-sm disabled:opacity-50"
              >
                <RiSaveLine className="text-base" />
                {isUpdating ? "Saving..." : "Save Details"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default CollegeProfilePage;