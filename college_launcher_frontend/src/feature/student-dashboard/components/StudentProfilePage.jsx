"use client";

import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
} from "react";

import Image from "next/image";
import toast from "react-hot-toast";

import {
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiMapPinLine,
  RiGraduationCapLine,
  RiHeartLine,
  RiCheckLine,
  RiBookOpenLine,
  RiCameraLine,
  RiUserSmileLine,
  RiCloseLine,
  RiAddLine,
  RiMedalLine,
  RiFileTextLine,
  RiUploadCloud2Line,
  RiTrash2Line,
  RiEyeLine,
} from "react-icons/ri";

import {
  useProfile,
  useUpdateProfile,
  useAcademicDetails,
  useUpdateAcademicDetails,
  useUpdatePreferences,
  useUpdateAddresses,
  useUploadAvatar,
  useMyDocuments,
  useUploadDocument,
} from "@/feature/student-dashboard/hooks/useStudentDashboard";

import { Country, State, City } from "country-state-city";
import CustomSearchableDropdown from "@/shared/components/ui/CustomSearchableDropdown";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";

const TABS = [
  {
    id: "personal",
    label: "Personal Info",
    icon: RiUserLine,
  },
  {
    id: "academic",
    label: "Academic Details",
    icon: RiGraduationCapLine,
  },
  {
    id: "address",
    label: "Address",
    icon: RiMapPinLine,
  },
  {
    id: "preferences",
    label: "Preferences",
    icon: RiHeartLine,
  },
  {
    id: "documents",
    label: "Documents",
    icon: RiFileTextLine,
  },
];

const emptyAddr = () => ({
  street: "",
  city: "",
  state: "",
  zipCode: "",
  country: "",
});

const StudentProfilePage = () => {
  // ───────────────────────────────────────────────────────────
  // APIs
  // ───────────────────────────────────────────────────────────
  const {
    data: profileData,
    isLoading,
  } = useProfile();

  const {
    data: academicData,
  } = useAcademicDetails();

  const updateProfileM =
    useUpdateProfile();

  const updateAcademicM =
    useUpdateAcademicDetails();

  const updatePreferencesM =
    useUpdatePreferences();

  const updateAddressesM =
    useUpdateAddresses();

  const uploadAvatarM =
    useUploadAvatar();

  const { data: documentsData } = useMyDocuments();
  const uploadDocM = useUploadDocument();

  // ───────────────────────────────────────────────────────────
  // Safe Data
  // ───────────────────────────────────────────────────────────
  const student =
    profileData?.student ||
    profileData ||
    {};

  const userId =
    student?.userId || {};

  const address =
    student?.address || {};

  const prefs =
    student?.preferences || {};

  // ───────────────────────────────────────────────────────────
  // States
  // ───────────────────────────────────────────────────────────
  const [activeTab, setActiveTab] =
    useState("personal");

  const interestRef =
    useRef(null);

  // ───────────────────────────────────────────────────────────
  // Avatar
  // ───────────────────────────────────────────────────────────
  const fullName =
    userId?.name || "";

  const avatarSrc = useMemo(() => {
    return (
      userId?.avatarUrl ||
      `https://ui-avatars.com/api/?name=${encodeURIComponent(
        fullName || "Student"
      )}&background=0ea5e9&color=fff`
    );
  }, [userId?.avatarUrl, fullName]);

  // ═══════════════════════════════════════════════════════════
  // PERSONAL FORM
  // ═══════════════════════════════════════════════════════════
  const [pForm, setPForm] =
    useState({
      firstName: "",
      lastName: "",
      phone: "",
      dateOfBirth: "",
      gender: "",
    });

  useEffect(() => {
    if (!student) return;

    const parts =
      (userId?.name || "")
        .split(" ")
        .filter(Boolean);

    setPForm({
      firstName: parts[0] || "",
      lastName:
        parts.slice(1).join(" ") || "",
      phone:
        userId?.phone || "",
      dateOfBirth:
        student?.dateOfBirth || "",
      gender:
        student?.gender || "",
    });
  }, [profileData]);

  const handlePersonalSubmit = (e) => {
    e.preventDefault();

    const payload = {
      name:
        `${pForm.firstName} ${pForm.lastName}`.trim(),

      phone: pForm.phone,

      dateOfBirth:
        pForm.dateOfBirth,

      gender:
        pForm.gender,
    };

    updateProfileM.mutate(payload, {
      onSuccess: () =>
        toast.success(
          "Personal info updated"
        ),

      onError: (err) =>
        toast.error(
          err?.response?.data?.message ||
          "Failed to update"
        ),
    });
  };

  // ═══════════════════════════════════════════════════════════
  // ACADEMIC FORM
  // ═══════════════════════════════════════════════════════════
  const [aForm, setAForm] =
    useState({
      tenth: {},
      twelfth: {},
      graduation: {},
    });

  useEffect(() => {
    if (!academicData) return;

    setAForm({
      tenth: {
        institution: academicData?.tenth?.school || "",
        board: academicData?.tenth?.board || "",
        score: academicData?.tenth?.percentage?.toString() || "",
      },
      twelfth: {
        institution: academicData?.twelfth?.college || "",
        board: academicData?.twelfth?.board || "",
        score: academicData?.twelfth?.percentage?.toString() || "",
      },
      graduation: {
        institution: academicData?.graduation?.college || "",
        board: academicData?.graduation?.board || "",
        score: academicData?.graduation?.percentage?.toString() || "",
      },
    });
  }, [academicData]);

  const updateAcademicField = (
    level,
    field,
    value
  ) => {
    setAForm((prev) => ({
      ...prev,
      [level]: {
        ...prev[level],
        [field]: value,
      },
    }));
  };

  const handleAcademicSubmit = (e) => {
    e.preventDefault();

    const payload = {
      tenth: {
        school: aForm.tenth.institution || "",
        board: aForm.tenth.board || "",
        percentage: aForm.tenth.score ? Number(aForm.tenth.score) : undefined,
      },
      twelfth: {
        college: aForm.twelfth.institution || "",
        board: aForm.twelfth.board || "",
        percentage: aForm.twelfth.score ? Number(aForm.twelfth.score) : undefined,
      },
      graduation: {
        college: aForm.graduation.institution || "",
        board: aForm.graduation.board || "",
        percentage: aForm.graduation.score ? Number(aForm.graduation.score) : undefined,
      },
    };

    updateAcademicM.mutate(payload, {
      onSuccess: () =>
        toast.success(
          "Academic details updated"
        ),

      onError: (err) =>
        toast.error(
          err?.response?.data?.message ||
          "Failed to update"
        ),
    });
  };

  // ═══════════════════════════════════════════════════════════
  // ADDRESS FORM
  // ═══════════════════════════════════════════════════════════
  const [addrForm, setAddrForm] =
    useState(emptyAddr());

  useEffect(() => {
    setAddrForm({
      street:
        address?.street || "",
      city:
        address?.city || "",
      state:
        address?.state || "",
      zipCode:
        address?.pincode || address?.zipCode || "",
      country:
        address?.country || "",
    });
  }, [profileData]);

  const countries = useMemo(() => Country.getAllCountries(), []);

  const selectedCountryObj = useMemo(() => {
    if (!addrForm.country) return null;
    return (
      countries.find((c) => c.isoCode === addrForm.country) ||
      countries.find((c) => c.name.toLowerCase() === addrForm.country.toLowerCase())
    );
  }, [countries, addrForm.country]);

  const states = useMemo(
    () => (selectedCountryObj ? State.getStatesOfCountry(selectedCountryObj.isoCode) : []),
    [selectedCountryObj]
  );

  const selectedStateObj = useMemo(() => {
    if (!addrForm.state || !selectedCountryObj) return null;
    return (
      states.find((s) => s.isoCode === addrForm.state) ||
      states.find((s) => s.name.toLowerCase() === addrForm.state.toLowerCase())
    );
  }, [states, addrForm.state, selectedCountryObj]);

  const cities = useMemo(
    () =>
      selectedCountryObj && selectedStateObj
        ? City.getCitiesOfState(selectedCountryObj.isoCode, selectedStateObj.isoCode)
        : [],
    [selectedCountryObj, selectedStateObj]
  );

  const handleAddressSubmit = (e) => {
    e.preventDefault();

    const payload = {
      street: addrForm.street,
      city: addrForm.city,
      state: addrForm.state,
      pincode: addrForm.zipCode,
      country: addrForm.country
    };

    updateAddressesM.mutate(
      payload,
      {
        onSuccess: () =>
          toast.success(
            "Address updated"
          ),

        onError: (err) =>
          toast.error(
            err?.response?.data?.message ||
            "Failed to update"
          ),
      }
    );
  };

  // ═══════════════════════════════════════════════════════════
  // PREFERENCES
  // ═══════════════════════════════════════════════════════════
  const [prefForm, setPrefForm] =
    useState({
      notifications: {
        email: true,
        sms: false,
        push: true,
      },

      theme: "system",

      language: "en-US",

      courseInterest: [],

      communicationPreference: "email",
      streamInterest: "ug",
      budget: "3L",
    });

  useEffect(() => {
    const maxBudget = prefs?.budget?.max;
    let budgetOption = "3L";
    if (maxBudget !== undefined) {
      if (maxBudget <= 100000) budgetOption = "1L";
      else if (maxBudget <= 300000) budgetOption = "3L";
      else if (maxBudget <= 500000) budgetOption = "5L";
      else budgetOption = "10L";
    }

    setPrefForm({
      notifications:
        prefs?.notifications || {
          email: true,
          sms: false,
          push: true,
        },

      theme:
        prefs?.theme || "system",

      language:
        prefs?.language || "en-US",

      courseInterest:
        prefs?.courseInterest || [],

      communicationPreference:
        prefs?.communicationPreference ||
        "email",
      streamInterest: prefs?.streamInterest || "ug",
      budget: budgetOption,
    });
  }, [profileData]);

  const removeInterest = (item) => {
    setPrefForm((p) => ({
      ...p,
      courseInterest:
        p.courseInterest.filter(
          (x) => x !== item
        ),
    }));
  };

  const addInterest = (val) => {
    const v = val.trim();

    if (
      v &&
      !prefForm.courseInterest.includes(v)
    ) {
      setPrefForm((p) => ({
        ...p,
        courseInterest: [
          ...p.courseInterest,
          v,
        ],
      }));
    }
  };

  const handlePreferencesSubmit = (
    e
  ) => {
    e.preventDefault();

    const budgetMin = prefForm.budget === "1L" ? 0 : prefForm.budget === "3L" ? 100000 : prefForm.budget === "5L" ? 300000 : 500000;
    const budgetMax = prefForm.budget === "1L" ? 100000 : prefForm.budget === "3L" ? 300000 : prefForm.budget === "5L" ? 500000 : 10000000;

    const payload = {
      notifications: prefForm.notifications,
      theme: prefForm.theme,
      language: prefForm.language,
      courseInterest: prefForm.courseInterest,
      communicationPreference: prefForm.communicationPreference,
      streamInterest: prefForm.streamInterest,
      budget: {
        min: budgetMin,
        max: budgetMax,
      }
    };

    updatePreferencesM.mutate(
      payload,
      {
        onSuccess: () =>
          toast.success(
            "Preferences updated"
          ),

        onError: (err) =>
          toast.error(
            err?.response?.data?.message ||
            "Failed to update"
          ),
      }
    );
  };

  // ═══════════════════════════════════════════════════════════
  // AVATAR
  // ═══════════════════════════════════════════════════════════
  const handleAvatarUpload = (e) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    if (
      ![
        "image/jpeg",
        "image/png",
        "image/gif",
      ].includes(file.type)
    ) {
      return toast.error(
        "JPEG, PNG or GIF only"
      );
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      return toast.error(
        "Max 5 MB"
      );
    }

    const fd = new FormData();

    fd.append("avatar", file);

    uploadAvatarM.mutate(fd, {
      onSuccess: () =>
        toast.success(
          "Avatar updated"
        ),

      onError: (err) =>
        toast.error(
          err?.response?.data?.message ||
          "Upload failed"
        ),
    });
  };

  // ═══════════════════════════════════════════════════════════
  // DOCUMENTS
  // ═══════════════════════════════════════════════════════════
  const mapDocTypeToBackend = (type) => {
    switch (type) {
      case "photo": return "photo";
      case "aadhar": return "id_proof";
      case "10th_marksheet": return "marksheet_10";
      case "12th_marksheet": return "marksheet_12";
      case "domicile": return "migration";
      case "category_cert": return "caste_certificate";
      default: return "other";
    }
  };

  const mapBackendDocTypeToFrontend = (type) => {
    switch (type) {
      case "photo": return "photo";
      case "id_proof": return "aadhar";
      case "marksheet_10": return "10th_marksheet";
      case "marksheet_12": return "12th_marksheet";
      case "migration": return "domicile";
      case "caste_certificate": return "category_cert";
      default: return "other";
    }
  };

  const handleDocUpload = (docType, label, file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    const fd = new FormData();
    fd.append("document", file);
    fd.append("type", mapDocTypeToBackend(docType));
    fd.append("name", file.name);

    toast.promise(
      new Promise((resolve, reject) => {
        uploadDocM.mutate(fd, {
          onSuccess: (data) => resolve(data),
          onError: (err) => reject(err),
        });
      }),
      {
        loading: `Uploading ${label}...`,
        success: `${label} uploaded successfully!`,
        error: (err) => err?.response?.data?.message || `Failed to upload ${label}`,
      }
    );
  };

  // ═══════════════════════════════════════════════════════════
  // LOADING
  // ═══════════════════════════════════════════════════════════
  if (isLoading) {
    return (
      <div className="animate-pulse space-y-4 p-6">
        <div className="h-8 w-48 bg-gray-200 rounded-lg" />

        <div className="grid grid-cols-4 gap-6">
          <div className="h-80 bg-gray-200 rounded-2xl" />

          <div className="col-span-3 h-80 bg-gray-200 rounded-2xl" />
        </div>
      </div>
    );
  }

  // ═══════════════════════════════════════════════════════════
  // UI
  // ═══════════════════════════════════════════════════════════
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          Student Profile
        </h1>

        <p className="text-sm text-gray-500 mt-0.5">
          Manage your personal info,
          academics & preferences
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card className="p-6 rounded-2xl">
            <div className="text-center">
              <div className="relative inline-block mb-4">
                <div className="h-24 w-24 rounded-full ring-4 ring-blue-100 mx-auto overflow-hidden bg-gradient-to-br from-blue-100 to-sky-200">
                  <Image
                    key={avatarSrc}
                    src={avatarSrc}
                    alt={
                      fullName ||
                      "Student"
                    }
                    width={96}
                    height={96}
                    className="h-24 w-24 object-cover"
                    unoptimized
                  />
                </div>

                <label
                  className={`absolute bottom-0 right-0 h-8 w-8 bg-white rounded-full shadow-lg border border-gray-100 flex items-center justify-center cursor-pointer hover:bg-blue-50 transition-colors ${uploadAvatarM.isPending
                    ? "opacity-50 pointer-events-none"
                    : ""
                    }`}
                >
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif"
                    onChange={
                      handleAvatarUpload
                    }
                    className="hidden"
                  />

                  <RiCameraLine className="text-blue-500 text-sm" />
                </label>
              </div>

              <h3 className="font-bold text-gray-900">
                {fullName ||
                  "Student"}
              </h3>

              <p className="text-sm text-gray-500 truncate">
                {userId?.email || ""}
              </p>
            </div>

            <nav className="mt-6 space-y-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() =>
                    setActiveTab(tab.id)
                  }
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-gray-600 hover:bg-gray-50"
                    }`}
                >
                  <tab.icon className="text-base shrink-0" />

                  {tab.label}
                </button>
              ))}
            </nav>
          </Card>
        </div>

        {/* Main */}
        <div className="lg:col-span-3">
          <Card className="p-6 rounded-2xl">

            {/* PERSONAL */}
            {activeTab === "personal" && (
              <form
                onSubmit={
                  handlePersonalSubmit
                }
                className="space-y-6"
              >
                <div className="flex items-center gap-2 mb-2">
                  <RiUserSmileLine className="text-blue-600 text-xl" />

                  <h2 className="text-lg font-bold text-gray-900">
                    Personal Information
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <Input
                    label="First Name"
                    value={
                      pForm.firstName
                    }
                    onChange={(e) =>
                      setPForm({
                        ...pForm,
                        firstName:
                          e.target.value,
                      })
                    }
                    placeholder="First Name"
                  />

                  <Input
                    label="Last Name"
                    value={
                      pForm.lastName
                    }
                    onChange={(e) =>
                      setPForm({
                        ...pForm,
                        lastName:
                          e.target.value,
                      })
                    }
                    placeholder="Last Name"
                  />

                  <Input
                    label="Phone Number"
                    value={
                      pForm.phone
                    }
                    onChange={(e) =>
                      setPForm({
                        ...pForm,
                        phone:
                          e.target.value,
                      })
                    }
                    placeholder="Phone Number"
                  />

                  <Input
                    label="Date of Birth"
                    type="date"
                    value={
                      pForm.dateOfBirth
                    }
                    onChange={(e) =>
                      setPForm({
                        ...pForm,
                        dateOfBirth:
                          e.target.value,
                      })
                    }
                  />

                </div>

                <div>
                  <label className="text-sm font-semibold text-gray-700 mb-2 block">
                    Gender
                  </label>

                  <select
                    value={pForm.gender}
                    onChange={(e) =>
                      setPForm({
                        ...pForm,
                        gender:
                          e.target.value,
                      })
                    }
                    className="w-full h-11 rounded-xl border border-gray-200 px-4 outline-none focus:border-blue-500"
                  >
                    <option value="">
                      Select Gender
                    </option>

                    <option value="male">
                      Male
                    </option>

                    <option value="female">
                      Female
                    </option>

                    <option value="other">
                      Other
                    </option>
                  </select>
                </div>

                <Button
                  type="submit"
                  disabled={
                    updateProfileM.isPending
                  }
                >
                  {updateProfileM.isPending
                    ? "Saving..."
                    : "Save Changes"}
                </Button>
              </form>
            )}

            {/* ACADEMIC */}
            {activeTab === "academic" && (
              <form
                onSubmit={
                  handleAcademicSubmit
                }
                className="space-y-8"
              >
                <div className="flex items-center gap-2">
                  <RiGraduationCapLine className="text-blue-600 text-xl" />

                  <h2 className="text-lg font-bold text-gray-900">
                    Academic Details
                  </h2>
                </div>

                {[
                  {
                    key: "tenth",
                    title: "10th",
                  },
                  {
                    key: "twelfth",
                    title: "12th",
                  },
                  {
                    key: "graduation",
                    title:
                      "Graduation",
                  },
                ].map((item) => (
                  <div
                    key={item.key}
                    className="border border-gray-100 rounded-2xl p-5"
                  >
                    <h3 className="font-bold text-gray-900 mb-4">
                      {item.title}
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                      <Input
                        label="School / College"
                        value={
                          aForm?.[
                            item.key
                          ]?.institution ||
                          ""
                        }
                        onChange={(e) =>
                          updateAcademicField(
                            item.key,
                            "institution",
                            e.target.value
                          )
                        }
                      />

                      <Input
                        label="Board / University"
                        value={
                          aForm?.[
                            item.key
                          ]?.board ||
                          ""
                        }
                        onChange={(e) =>
                          updateAcademicField(
                            item.key,
                            "board",
                            e.target.value
                          )
                        }
                      />

                      <Input
                        label="Percentage / CGPA"
                        value={
                          aForm?.[
                            item.key
                          ]?.score ||
                          ""
                        }
                        onChange={(e) =>
                          updateAcademicField(
                            item.key,
                            "score",
                            e.target.value
                          )
                        }
                      />

                    </div>
                  </div>
                ))}

                <Button
                  type="submit"
                  disabled={
                    updateAcademicM.isPending
                  }
                >
                  {updateAcademicM.isPending
                    ? "Saving..."
                    : "Save Academic Details"}
                </Button>
              </form>
            )}

            {/* ADDRESS */}
            {activeTab === "address" && (
              <form
                onSubmit={
                  handleAddressSubmit
                }
                className="space-y-6"
              >
                <div className="flex items-center gap-2">
                  <RiMapPinLine className="text-blue-600 text-xl" />

                  <h2 className="text-lg font-bold text-gray-900">
                    Address Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

                  <Input
                    label="Street"
                    value={
                      addrForm.street
                    }
                    onChange={(e) =>
                      setAddrForm({
                        ...addrForm,
                        street:
                          e.target.value,
                      })
                    }
                  />

                  <Input
                    label="Zip Code"
                    value={
                      addrForm.zipCode
                    }
                    onChange={(e) =>
                      setAddrForm({
                        ...addrForm,
                        zipCode:
                          e.target.value,
                      })
                    }
                  />

                  <CustomSearchableDropdown
                    label="Country"
                    value={selectedCountryObj?.name || ""}
                    onChange={(val) => {
                      const matched = countries.find((c) => c.name === val);
                      setAddrForm((prev) => ({
                        ...prev,
                        country: matched?.isoCode || "",
                        state: "",
                        city: "",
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
                      setAddrForm((prev) => ({
                        ...prev,
                        state: matched?.isoCode || "",
                        city: "",
                      }));
                    }}
                    options={states.map((s) => s.name)}
                    placeholder="Select State"
                    disabled={!addrForm.country}
                  />

                  <CustomSearchableDropdown
                    label="City"
                    value={addrForm.city}
                    onChange={(val) => {
                      setAddrForm((prev) => ({
                        ...prev,
                        city: val,
                      }));
                    }}
                    options={cities.map((c) => c.name)}
                    placeholder="Select City"
                    disabled={!addrForm.state}
                  />

                </div>

                <Button
                  type="submit"
                  disabled={
                    updateAddressesM.isPending
                  }
                >
                  {updateAddressesM.isPending
                    ? "Saving..."
                    : "Save Address"}
                </Button>
              </form>
            )}

            {/* PREFERENCES */}
            {activeTab ===
              "preferences" && (
                <form
                  onSubmit={
                    handlePreferencesSubmit
                  }
                  className="space-y-6"
                >
                  <div className="flex items-center gap-2">
                    <RiHeartLine className="text-blue-600 text-xl" />

                    <h2 className="text-lg font-bold text-gray-900">
                      Preferences
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Stream Interest */}
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Stream Interest
                      </label>
                      <select
                        value={prefForm.streamInterest}
                        onChange={(e) =>
                          setPrefForm({
                            ...prefForm,
                            streamInterest: e.target.value,
                          })
                        }
                        className="w-full h-11 rounded-xl border border-gray-200 px-4 outline-none focus:border-blue-500 bg-white"
                      >
                        <option value="ug">Undergraduate (UG)</option>
                        <option value="pg">Postgraduate (PG)</option>
                        <option value="diploma">Diploma</option>
                        <option value="phd">PhD</option>
                        <option value="certificate">Certificate</option>
                        <option value="online">Online</option>
                      </select>
                    </div>

                    {/* Budget */}
                    <div>
                      <label className="text-sm font-semibold text-gray-700 mb-2 block">
                        Max Annual Budget
                      </label>
                      <select
                        value={prefForm.budget}
                        onChange={(e) =>
                          setPrefForm({
                            ...prefForm,
                            budget: e.target.value,
                          })
                        }
                        className="w-full h-11 rounded-xl border border-gray-200 px-4 outline-none focus:border-blue-500 bg-white"
                      >
                        <option value="1L">Below ₹1 Lakh</option>
                        <option value="3L">₹1 – 3 Lakhs</option>
                        <option value="5L">₹3 – 5 Lakhs</option>
                        <option value="10L">Above ₹5 Lakhs</option>
                      </select>
                    </div>
                  </div>

                  {/* Interests */}
                  <div>
                    <label className="text-sm font-semibold text-gray-700 mb-2 block">
                      Course Interests
                    </label>

                    <div className="flex gap-2">
                      <input
                        ref={interestRef}
                        type="text"
                        placeholder="Add Interest"
                        className="flex-1 h-11 rounded-xl border border-gray-200 px-4 outline-none focus:border-blue-500"
                      />

                      <button
                        type="button"
                        onClick={() => {
                          addInterest(
                            interestRef.current
                              ?.value || ""
                          );

                          if (
                            interestRef.current
                          ) {
                            interestRef.current.value =
                              "";
                          }
                        }}
                        className="h-11 w-11 rounded-xl bg-blue-600 text-white flex items-center justify-center"
                      >
                        <RiAddLine />
                      </button>
                    </div>

                    {prefForm
                      .courseInterest
                      ?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {prefForm.courseInterest.map(
                            (
                              item,
                              index
                            ) => (
                              <div
                                key={index}
                                className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-sm font-medium flex items-center gap-2"
                              >
                                {item}

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeInterest(
                                      item
                                    )
                                  }
                                >
                                  <RiCloseLine />
                                </button>
                              </div>
                            )
                          )}
                        </div>
                      )}
                  </div>

                  {/* Notifications */}
                  <div className="space-y-3">
                    <h3 className="font-semibold text-gray-900">
                      Notifications
                    </h3>

                    {[
                      {
                        key: "email",
                        label:
                          "Email Notifications",
                      },
                      {
                        key: "sms",
                        label:
                          "SMS Notifications",
                      },
                      {
                        key: "push",
                        label:
                          "Push Notifications",
                      },
                    ].map((item) => (
                      <label
                        key={item.key}
                        className="flex items-center gap-3 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={
                            prefForm
                              .notifications?.[
                            item.key
                            ]
                          }
                          onChange={(e) =>
                            setPrefForm({
                              ...prefForm,
                              notifications:
                              {
                                ...prefForm.notifications,
                                [item.key]:
                                  e.target
                                    .checked,
                              },
                            })
                          }
                        />

                        <span className="text-sm text-gray-700">
                          {item.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  <Button
                    type="submit"
                    disabled={
                      updatePreferencesM.isPending
                    }
                  >
                    {updatePreferencesM.isPending
                      ? "Saving..."
                      : "Save Preferences"}
                  </Button>
                </form>
              )}

            {/* DOCUMENTS */}
            {activeTab === "documents" && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-2">
                  <RiFileTextLine className="text-blue-600 text-xl" />
                  <h2 className="text-lg font-bold text-gray-900">
                    Document Center
                  </h2>
                </div>
                <p className="text-sm text-gray-500 -mt-3">
                  Upload and manage your required and optional academic documents once to pre-fill all your applications.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
                  {[
                    { type: "photo", label: "Passport Size Photo", required: true },
                    { type: "aadhar", label: "Aadhar Card", required: true },
                    { type: "10th_marksheet", label: "10th Marksheet", required: true },
                    { type: "12th_marksheet", label: "12th Marksheet", required: true },
                    { type: "domicile", label: "Domicile Certificate", required: false },
                    { type: "category_cert", label: "Category Certificate", required: false },
                  ].map((docType) => {
                    const docsList = documentsData?.documents || documentsData?.data?.data || documentsData?.data || documentsData || [];
                    const uploadedDoc = Array.isArray(docsList) ? docsList.find(
                      (d) => mapBackendDocTypeToFrontend(d.type) === docType.type
                    ) : null;

                    return (
                      <div
                        key={docType.type}
                        className="rounded-xl border border-gray-200 bg-white p-4 space-y-4 shadow-sm"
                      >
                        <div className="flex items-center justify-between">
                          <label className="font-semibold text-gray-700 text-sm">
                            {docType.label} {docType.required && <span className="text-red-500">*</span>}
                          </label>
                          {uploadedDoc && (
                            <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                              uploadedDoc.status === "verified" ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-amber-50 text-amber-700 border border-amber-200"
                            }`}>
                              {uploadedDoc.status === "verified" ? "Verified" : "Pending Approval"}
                            </span>
                          )}
                        </div>

                        {uploadedDoc ? (
                          <div className="flex items-center gap-3 rounded-lg bg-gray-50 p-3 border border-gray-100">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 shrink-0">
                              <RiFileTextLine className="text-xl" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="truncate text-xs font-medium text-gray-900">{uploadedDoc.name}</p>
                              <p className="text-[10px] text-gray-500">
                                Uploaded on {new Date(uploadedDoc.createdAt || uploadedDoc.updatedAt || new Date()).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => window.open(uploadedDoc.fileUrl || uploadedDoc.url, "_blank")}
                                className="p-2 hover:bg-gray-200 rounded-lg text-gray-600 transition-colors"
                                title="View Document"
                              >
                                <RiEyeLine className="text-lg" />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg py-5 px-4 cursor-pointer hover:bg-gray-50 transition-colors">
                            <RiUploadCloud2Line className="text-3xl text-gray-400 mb-1" />
                            <span className="text-xs font-medium text-blue-600">Click to upload</span>
                            <span className="text-[10px] text-gray-400 mt-0.5">PDF, JPG, PNG up to 5MB</span>
                            <input
                              type="file"
                              className="hidden"
                              accept=".jpg,.jpeg,.png,.pdf"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleDocUpload(docType.type, docType.label, file);
                                }
                              }}
                            />
                          </label>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

          </Card>
        </div>
      </div>
    </div>
  );
};

export default StudentProfilePage;
