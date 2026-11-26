"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useInvalidateQueries } from "@/shared/hooks/useInvalidateQueries";
import Card from "@/shared/components/ui/Card";
import Button from "@/shared/components/ui/Button";
import Input from "@/shared/components/ui/Input";
import Select from "@/shared/components/ui/Select";
import {
  RiSettingsLine,
  RiGlobalLine,
  RiMoneyRupeeCircleLine,
  RiSlideshowLine,
  RiSearchLine,
  RiSaveLine,
  RiCheckLine,
  RiFilterLine
} from "react-icons/ri";
import {
  getGeneralSettings,
  updateGeneralSettings,
  getPaymentGatewaySettings,
  updatePaymentGatewaySettings,
  testPaymentGateway,
  getCommissionSettings,
  updateCommissionSettings,
  getPlatformSettings,
  updatePlatformSettings,
  getPlatformFeatures,
  updatePlatformFeatures,
  getSeoSettings,
  updateSeoSettings,
  getCollegeFilters,
  updateCollegeFilters
} from "@/feature/settings/api/settings.service";

import toast from "react-hot-toast";

const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState("general");
  const [removedAds, setRemovedAds] = useState({});
  const queryClient = useQueryClient();
  const invalidate = useInvalidateQueries();

  const { data: generalData, isLoading: generalLoading } = useQuery({
    queryKey: ["settings", "general"],
    queryFn: getGeneralSettings,
    enabled: activeTab === "general"
  });

  const { data: gatewayData, isLoading: gatewayLoading } = useQuery({
    queryKey: ["settings", "payment-gateway"],
    queryFn: getPaymentGatewaySettings,
    enabled: activeTab === "payment"
  });

  const { data: commissionData, isLoading: commissionLoading } = useQuery({
    queryKey: ["settings", "commission"],
    queryFn: getCommissionSettings,
    enabled: activeTab === "commission"
  });

  const { data: platformData, isLoading: platformLoading } = useQuery({
    queryKey: ["settings", "platform"],
    queryFn: getPlatformSettings,
    enabled: activeTab === "platform"
  });

  const { data: seoData, isLoading: seoLoading } = useQuery({
    queryKey: ["settings", "seo"],
    queryFn: getSeoSettings,
    enabled: activeTab === "seo"
  });

  const { data: filtersData, isLoading: filtersLoading } = useQuery({
    queryKey: ["settings", "college-filters"],
    queryFn: getCollegeFilters,
    enabled: activeTab === "filters"
  });

  const { data: featuresData } = useQuery({
    queryKey: ["settings", "platform-features"],
    queryFn: getPlatformFeatures,
    enabled: activeTab === "platform"
  });

  const updateGeneralMutation = useMutation({
    mutationFn: updateGeneralSettings,
    onSuccess: () => {
      queryClient.invalidateQueries(["settings", "general"]);
      toast.success("General settings updated successfully");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to update general settings");
    }
  });

  const updateGatewayMutation = useMutation({
    mutationFn: updatePaymentGatewaySettings,
    onSuccess: () => invalidate(["settings", "payment-gateway"])
  });

  const [testStatus, setTestStatus] = useState(null);

  const testGatewayMutation = useMutation({
    mutationFn: testPaymentGateway,
    onSuccess: (data) => {
      setTestStatus({ success: true, message: data?.message || "Connection successful!" });
      toast.success("Test Connection Successful!");
    },
    onError: (err) => {
      const message = err?.response?.data?.message || "Connection failed. Please check your credentials.";
      setTestStatus({ success: false, message });
      toast.error(message);
    }
  });

  const updateCommissionMutation = useMutation({
    mutationFn: updateCommissionSettings,
    onSuccess: () => invalidate(["settings", "commission"])
  });

  const updatePlatformMutation = useMutation({
    mutationFn: updatePlatformSettings,
    onSuccess: () => invalidate(["settings", "platform"])
  });

  const updateSeoMutation = useMutation({
    mutationFn: updateSeoSettings,
    onSuccess: () => invalidate(["settings", "seo"])
  });

  const updateFiltersMutation = useMutation({
    mutationFn: updateCollegeFilters,
    onSuccess: () => {
      queryClient.invalidateQueries(["settings", "college-filters"]);
      toast.success("College filters updated successfully!");
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || "Failed to update college filters.");
    }
  });

  const updateFeaturesMutation = useMutation({
    mutationFn: updatePlatformFeatures,
    onSuccess: () => invalidate(["settings", "platform-features"])
  });

  const tabs = [
    { id: "general", label: "General", icon: RiGlobalLine },
    { id: "payment", label: "Payment Gateway", icon: RiMoneyRupeeCircleLine },
    { id: "commission", label: "Commission", icon: RiSettingsLine },
    { id: "platform", label: "Platform", icon: RiSlideshowLine },
    { id: "seo", label: "SEO", icon: RiSearchLine },
    { id: "filters", label: "College Filters", icon: RiFilterLine }
  ];

  const getFormData = (formElement) => {
    const formData = new FormData(formElement);
    const data = {};
    formData.forEach((value, key) => {
      data[key] = value;
    });
    // Explicitly handle all checkbox elements to send true/false
    const checkboxes = formElement.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach((cb) => {
      data[cb.name] = cb.checked;
    });
    return data;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Settings</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Configure platform settings and preferences.</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-gray-200">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-colors ${
              activeTab === tab.id
                ? "bg-white text-blue-600 border-b-2 border-blue-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            <tab.icon className="inline mr-2" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {activeTab === "general" && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">General Settings</h2>
            {generalLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const rawFd = new FormData(form);
                  const fd = new FormData();

                  rawFd.forEach((value, key) => {
                    if (
                      key === "heroTopAdImg" ||
                      key === "homeHorizontalAdImg" ||
                      key === "homeHorizontalAdImg2" ||
                      key === "homeSidebarAdImg" ||
                      key === "collegeHorizontalAdImg" ||
                      key === "collegeSidebarAdImg" ||
                      key === "heroTopAdImgFile" ||
                      key === "homeHorizontalAdImgFile" ||
                      key === "homeHorizontalAdImg2File" ||
                      key === "homeSidebarAdImgFile" ||
                      key === "collegeHorizontalAdImgFile" ||
                      key === "collegeSidebarAdImgFile"
                    ) {
                      return;
                    }
                    fd.append(key, value);
                  });

                  const handleAdField = (fieldName, fileInputName) => {
                    const fileInput = form.elements[fileInputName];
                    const hasNewFile = fileInput?.files?.length > 0;
                    if (hasNewFile) {
                      fd.append(fieldName, fileInput.files[0]);
                    } else if (removedAds[fieldName]) {
                      fd.append(fieldName, "");
                    }
                  };

                  handleAdField("heroTopAdImg", "heroTopAdImgFile");
                  handleAdField("homeHorizontalAdImg", "homeHorizontalAdImgFile");
                  handleAdField("homeHorizontalAdImg2", "homeHorizontalAdImg2File");
                  handleAdField("homeSidebarAdImg", "homeSidebarAdImgFile");
                  handleAdField("collegeHorizontalAdImg", "collegeHorizontalAdImgFile");
                  handleAdField("collegeSidebarAdImg", "collegeSidebarAdImgFile");

                  updateGeneralMutation.mutate(fd, {
                    onSuccess: () => {
                      setRemovedAds({});
                      if (form.heroTopAdImgFile) form.heroTopAdImgFile.value = "";
                      if (form.homeHorizontalAdImgFile) form.homeHorizontalAdImgFile.value = "";
                      if (form.homeHorizontalAdImg2File) form.homeHorizontalAdImg2File.value = "";
                      if (form.homeSidebarAdImgFile) form.homeSidebarAdImgFile.value = "";
                      if (form.collegeHorizontalAdImgFile) form.collegeHorizontalAdImgFile.value = "";
                      if (form.collegeSidebarAdImgFile) form.collegeSidebarAdImgFile.value = "";
                    }
                  });
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Platform Name" name="platformName" defaultValue={generalData?.platformName || ""} />
                  <Input label="Support Email" name="supportEmail" defaultValue={generalData?.supportEmail || ""} />
                  <Input label="Support Phone" name="supportPhone" defaultValue={generalData?.supportPhone || ""} />
                  <Select
                    label="Timezone"
                    name="timezone"
                    defaultValue={generalData?.timezone || ""}
                    options={[
                      { value: "Asia/Kolkata", label: "Asia/Kolkata" },
                      { value: "UTC", label: "UTC" }
                    ]}
                  />
                  <Select
                    label="Currency"
                    name="currency"
                    defaultValue={generalData?.currency || "INR"}
                    options={[
                      { value: "INR", label: "INR" },
                      { value: "USD", label: "USD" }
                    ]}
                  />

                  <div className="col-span-1 md:col-span-2 mt-6 border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-bold text-gray-950">Homepage Ad Banners</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Upload horizontal, hero top (~100px), and sidebar ads for visitors on the main portal homepage.</p>
                  </div>

                  {/* Hero Slider Top Ad (Above Carousel) */}
                  <div className="col-span-1 md:col-span-2 border-2 border-blue-200 rounded-xl p-4 space-y-3 bg-blue-50/30">
                    <span className="text-xs font-bold text-blue-700 uppercase tracking-wider flex items-center gap-2">
                      <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded">NEW</span>
                      Hero Slider Top Ad (Above Main Banner Carousel ~100px Height)
                    </span>
                    {generalData?.heroTopAdImg && !removedAds.heroTopAdImg ? (
                      <div className="flex items-center justify-between gap-4 p-2 bg-white rounded-lg border border-gray-100">
                        <img src={generalData.heroTopAdImg} alt="Hero Slider Top Ad" className="h-16 object-contain rounded border" />
                        <button
                          type="button"
                          onClick={() => setRemovedAds(prev => ({ ...prev, heroTopAdImg: true }))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Remove Ad
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-dashed border-gray-200">No Hero Top Ad banner uploaded (default banner will be shown).</p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <Input label="Upload Hero Top Ad Image (Recommended: 1200x100 px or ~100px height)" name="heroTopAdImgFile" type="file" accept="image/*" />
                      <Input label="Redirect Target Link" name="heroTopAdUrl" defaultValue={generalData?.heroTopAdUrl || "/colleges"} placeholder="/colleges or https://..." />
                    </div>
                  </div>

                  {/* Homepage Horizontal Ad 1 */}
                  <div className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Homepage Horizontal Ad 1 (Below Carousel)</span>
                    {generalData?.homeHorizontalAdImg && !removedAds.homeHorizontalAdImg ? (
                      <div className="flex items-center justify-between gap-4 p-2 bg-white rounded-lg border border-gray-100">
                        <img src={generalData.homeHorizontalAdImg} alt="Homepage Horizontal Ad 1" className="h-14 object-contain rounded border" />
                        <button
                          type="button"
                          onClick={() => setRemovedAds(prev => ({ ...prev, homeHorizontalAdImg: true }))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Remove Ad
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-dashed border-gray-200">No ad banner uploaded.</p>
                    )}
                    <Input label="Upload Horizontal Ad Image (Recommended: 1200x250 px)" name="homeHorizontalAdImgFile" type="file" accept="image/*" />
                    <Input label="Redirect Link" name="homeHorizontalAdUrl" defaultValue={generalData?.homeHorizontalAdUrl || ""} />
                  </div>

                  {/* Homepage Horizontal Ad 2 */}
                  <div className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Homepage Horizontal Ad 2 (Above Filter Section)</span>
                    {generalData?.homeHorizontalAdImg2 && !removedAds.homeHorizontalAdImg2 ? (
                      <div className="flex items-center justify-between gap-4 p-2 bg-white rounded-lg border border-gray-100">
                        <img src={generalData.homeHorizontalAdImg2} alt="Homepage Horizontal Ad 2" className="h-14 object-contain rounded border" />
                        <button
                          type="button"
                          onClick={() => setRemovedAds(prev => ({ ...prev, homeHorizontalAdImg2: true }))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Remove Ad
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-dashed border-gray-200">No ad banner uploaded.</p>
                    )}
                    <Input label="Upload Horizontal Ad Image (Recommended: 1200x250 px)" name="homeHorizontalAdImg2File" type="file" accept="image/*" />
                    <Input label="Redirect Link" name="homeHorizontalAdUrl2" defaultValue={generalData?.homeHorizontalAdUrl2 || ""} />
                  </div>

                  {/* Homepage Sidebar Ad */}
                  <div className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">Homepage Sidebar Ad</span>
                    {generalData?.homeSidebarAdImg && !removedAds.homeSidebarAdImg ? (
                      <div className="flex items-center justify-between gap-4 p-2 bg-white rounded-lg border border-gray-100">
                        <img src={generalData.homeSidebarAdImg} alt="Homepage Sidebar Ad" className="h-14 object-contain rounded border" />
                        <button
                          type="button"
                          onClick={() => setRemovedAds(prev => ({ ...prev, homeSidebarAdImg: true }))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Remove Ad
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-dashed border-gray-200">No ad banner uploaded.</p>
                    )}
                    <Input label="Upload Sidebar Ad Image (Recommended: 300x600 px)" name="homeSidebarAdImgFile" type="file" accept="image/*" />
                    <Input label="Redirect Link" name="homeSidebarAdUrl" defaultValue={generalData?.homeSidebarAdUrl || ""} />
                  </div>

                  <div className="col-span-1 md:col-span-2 mt-4 border-t border-gray-200 pt-4">
                    <h3 className="text-sm font-bold text-gray-950">College Detail Ad Banners</h3>
                    <p className="text-xs text-gray-500 mt-0.5">Upload horizontal and sidebar ads displayed on college landing pages.</p>
                  </div>

                  {/* College Detail Horizontal Ad */}
                  <div className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">College Detail Horizontal Ad</span>
                    {generalData?.collegeHorizontalAdImg && !removedAds.collegeHorizontalAdImg ? (
                      <div className="flex items-center justify-between gap-4 p-2 bg-white rounded-lg border border-gray-100">
                        <img src={generalData.collegeHorizontalAdImg} alt="College Detail Horizontal Ad" className="h-14 object-contain rounded border" />
                        <button
                          type="button"
                          onClick={() => setRemovedAds(prev => ({ ...prev, collegeHorizontalAdImg: true }))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Remove Ad
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-dashed border-gray-200">No ad banner uploaded.</p>
                    )}
                    <Input label="Upload Horizontal Ad Image (Recommended: 1200x250 px)" name="collegeHorizontalAdImgFile" type="file" accept="image/*" />
                    <Input label="Redirect Link" name="collegeHorizontalAdUrl" defaultValue={generalData?.collegeHorizontalAdUrl || ""} />
                  </div>

                  {/* College Detail Sidebar Ad */}
                  <div className="border border-gray-200 rounded-xl p-4 space-y-3 bg-gray-50/50">
                    <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">College Detail Sidebar Ad</span>
                    {generalData?.collegeSidebarAdImg && !removedAds.collegeSidebarAdImg ? (
                      <div className="flex items-center justify-between gap-4 p-2 bg-white rounded-lg border border-gray-100">
                        <img src={generalData.collegeSidebarAdImg} alt="College Detail Sidebar Ad" className="h-14 object-contain rounded border" />
                        <button
                          type="button"
                          onClick={() => setRemovedAds(prev => ({ ...prev, collegeSidebarAdImg: true }))}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-all"
                        >
                          Remove Ad
                        </button>
                      </div>
                    ) : (
                      <p className="text-xs text-gray-500 bg-white p-2 rounded-lg border border-dashed border-gray-200">No ad banner uploaded.</p>
                    )}
                    <Input label="Upload Sidebar Ad Image (Recommended: 300x600 px)" name="collegeSidebarAdImgFile" type="file" accept="image/*" />

                    <Input label="Redirect Link" name="collegeSidebarAdUrl" defaultValue={generalData?.collegeSidebarAdUrl || ""} />
                  </div>
                </div>
                <Button type="submit" loading={updateGeneralMutation.isLoading}>
                  <RiSaveLine /> Save Settings
                </Button>
              </form>
            )}
          </Card>
        )}

        {activeTab === "payment" && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Payment Gateway Settings</h2>
            {gatewayLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateGatewayMutation.mutate(getFormData(e.currentTarget));
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Razorpay Key ID" name="razorpayKeyId" defaultValue={gatewayData?.razorpayKeyId || ""} />
                  <Input label="Razorpay Key Secret" name="razorpayKeySecret" type="password" />
                  <Select
                    label="Test Mode"
                    name="testMode"
                    defaultValue={gatewayData?.testMode ? "true" : "false"}
                    options={[
                      { value: "true", label: "Enabled" },
                      { value: "false", label: "Disabled" }
                    ]}
                  />
                </div>

                {testStatus && (
                  <div className={`p-4 rounded-xl border flex items-start gap-3 ${testStatus.success ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}>
                    <div className="mt-0.5">
                      {testStatus.success ? (
                        <RiCheckLine className="text-green-600 text-lg" />
                      ) : (
                        <RiCheckLine className="text-red-500 text-lg rotate-180" />
                      )}
                    </div>
                    <div>
                      <p className={`text-sm font-semibold ${testStatus.success ? "text-green-700" : "text-red-700"}`}>
                        {testStatus.success ? "Connection Successful" : "Connection Failed"}
                      </p>
                      <p className={`text-xs mt-1 ${testStatus.success ? "text-green-600" : "text-red-600"}`}>
                        {testStatus.message}
                      </p>
                    </div>
                  </div>
                )}

                <Button
                  variant="outline"
                  type="button"
                  loading={testGatewayMutation.isPending}
                  disabled={testGatewayMutation.isPending}
                  className="mb-2"
                  onClick={() => {
                    setTestStatus(null);
                    testGatewayMutation.mutate();
                  }}
                >
                  <RiCheckLine />
                  {testGatewayMutation.isPending ? "Testing Connection..." : "Test Connection"}
                </Button>

                <div className="h-px bg-gray-200 my-2" />

                <Button type="submit" loading={updateGatewayMutation.isLoading}>
                  <RiSaveLine /> Save Settings
                </Button>
              </form>
            )}
          </Card>
        )}

        {activeTab === "commission" && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Commission Settings</h2>
            {commissionLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateCommissionMutation.mutate(getFormData(e.currentTarget));
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Default Commission %" name="defaultPercentage" type="number" min="0" max="100" step="0.1" defaultValue={commissionData?.defaultPercentage || ""} />
                  <Input label="Min Payout Amount (₹)" name="minPayoutAmount" type="number" min="0" step="1" defaultValue={commissionData?.minPayoutAmount || ""} />
                  <Input label="Max Payout Amount (₹)" name="maxPayoutAmount" type="number" min="0" step="1" defaultValue={commissionData?.maxPayoutAmount || ""} />
                  <Input label="Payout Processing Days" name="payoutProcessingDays" type="number" min="0" step="1" defaultValue={commissionData?.payoutProcessingDays || ""} />
                  <Select
                    label="Payout Frequency"
                    name="payoutFrequency"
                    defaultValue={commissionData?.payoutFrequency || "monthly"}
                    options={[
                      { value: "weekly", label: "Weekly" },
                      { value: "monthly", label: "Monthly" },
                      { value: "quarterly", label: "Quarterly" }
                    ]}
                  />
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" name="tdsEnabled" defaultChecked={commissionData?.tdsEnabled || false} className="h-4 w-4 rounded border-gray-300" />
                      <span className="text-sm font-medium text-gray-700">TDS Enabled</span>
                    </label>
                  </div>
                  <Input label="TDS Percentage %" name="tdsPercentage" type="number" min="0" max="100" step="0.1" defaultValue={commissionData?.tdsPercentage || ""} />
                </div>
                <Button type="submit" loading={updateCommissionMutation.isLoading}>
                  <RiSaveLine /> Save Settings
                </Button>
              </form>
            )}
          </Card>
        )}

        {activeTab === "platform" && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">Platform Settings</h2>
            {platformLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updatePlatformMutation.mutate(getFormData(e.currentTarget));
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" name="maintenanceMode" defaultChecked={platformData?.maintenanceMode || false} className="h-4 w-4 rounded border-gray-300" />
                      <span className="text-sm font-medium text-gray-700">Maintenance Mode</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" name="allowRegistration" defaultChecked={platformData?.allowRegistration ?? true} className="h-4 w-4 rounded border-gray-300" />
                      <span className="text-sm font-medium text-gray-700">Allow Registration</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" name="isPublic" defaultChecked={platformData?.isPublic ?? true} className="h-4 w-4 rounded border-gray-300" />
                      <span className="text-sm font-medium text-gray-700">Public Access</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-3 pt-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" name="telegramBotEnabled" defaultChecked={platformData?.telegramBotEnabled || false} className="h-4 w-4 rounded border-gray-300" />
                      <span className="text-sm font-medium text-gray-700">Telegram Bot Enabled</span>
                    </label>
                  </div>
                  <Input label="Message Timeout (ms)" name="messageTimeout" type="number" min="0" step="1" defaultValue={platformData?.messageTimeout || 30000} />
                  <Input label="Max Upload Size (MB)" name="maxUploadSize" type="number" min="1" step="1" defaultValue={platformData?.maxUploadSize || 10} />
                  <Input label="Session Timeout (min)" name="sessionTimeout" type="number" min="1" step="1" defaultValue={platformData?.sessionTimeout || 60} />
                  <Input label="Max Login Attempts" name="maxLoginAttempts" type="number" min="1" step="1" defaultValue={platformData?.maxLoginAttempts || 5} />
                </div>
                <Button type="submit" loading={updatePlatformMutation.isLoading}>
                  <RiSaveLine /> Save Settings
                </Button>
              </form>
            )}

            <div className="mt-8 pt-6 border-t border-gray-200">
              <h3 className="text-base font-bold text-gray-900 mb-1">Platform Features</h3>
              <p className="text-xs text-gray-500 mb-4">Comma-separated feature keys that are enabled on the platform.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateFeaturesMutation.mutate(getFormData(e.currentTarget));
                }}
                className="space-y-3"
              >
                <Input
                  label="Enabled Features"
                  name="features"
                  placeholder="e.g. lead_tracking, referral_system, coupon_codes"
                  defaultValue={Array.isArray(featuresData) ? featuresData.join(", ") : (Array.isArray(featuresData?.features) ? featuresData.features.join(", ") : "")}
                />
                <Button type="submit" loading={updateFeaturesMutation.isLoading} variant="outline">
                  <RiSaveLine /> Update Features
                </Button>
              </form>
            </div>
          </Card>
        )}

        {activeTab === "seo" && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">SEO Settings</h2>
            {seoLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  updateSeoMutation.mutate(getFormData(e.currentTarget));
                }}
                className="space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="Site Title" name="siteTitle" defaultValue={seoData?.siteTitle || ""} />
                  <Input label="Meta Description" name="metaDescription" defaultValue={seoData?.metaDescription || ""} />
                  <Input label="Meta Keywords" name="metaKeywords" placeholder="comma-separated" defaultValue={seoData?.metaKeywords || ""} />
                  <Input label="OG Image URL" name="ogImage" defaultValue={seoData?.ogImage || ""} />
                  <Input label="OG Title" name="ogTitle" defaultValue={seoData?.ogTitle || ""} />
                  <Input label="OG Description" name="ogDescription" defaultValue={seoData?.ogDescription || ""} />
                  <Input label="Twitter Handle" name="twitterHandle" placeholder="@username" defaultValue={seoData?.twitterHandle || ""} />
                  <Input label="Canonical URL" name="canonicalUrl" defaultValue={seoData?.canonicalUrl || ""} />
                  <Input label="Robots Txt" name="robotsTxt" defaultValue={seoData?.robotsTxt || ""} />
                  <Input label="Structured Data" name="structuredData" defaultValue={seoData?.structuredData || ""} />
                </div>
                <Button type="submit" loading={updateSeoMutation.isLoading}>
                  <RiSaveLine /> Save Settings
                </Button>
              </form>
            )}
          </Card>
        )}

        {activeTab === "filters" && (
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4">College Filters Configuration</h2>
            <p className="text-xs text-gray-500 mb-6">
              Configure options that visitors can select when filtering colleges on the home page and listing page. 
              Use comma-separated values for list fields.
            </p>
            {filtersLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const raw = getFormData(e.currentTarget);
                  
                  const arrayFields = [
                    "studyModes", "studyModesHome", "streams", "courses", "specializations",
                    "countries", "states", "feesHome", "exams", "instituteTypes", "accreditations"
                  ];
                  
                  const payload = {};
                  arrayFields.forEach(field => {
                    if (raw[field] !== undefined) {
                      payload[field] = raw[field].split(",").map(s => s.trim()).filter(Boolean);
                    }
                  });
                  
                  try {
                    payload.stateDistricts = JSON.parse(raw.stateDistricts || "{}");
                  } catch (err) {
                    toast.error("Invalid JSON for State Districts mapping!");
                    return;
                  }
                  
                  try {
                    payload.feePresets = JSON.parse(raw.feePresets || "[]");
                  } catch (err) {
                    toast.error("Invalid JSON for Fee Presets!");
                    return;
                  }
                  
                  updateFiltersMutation.mutate(payload);
                }}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input label="Study Modes (Sidebar)" name="studyModes" defaultValue={filtersData?.studyModes?.join(", ") || ""} />
                  <Input label="Study Modes (Homepage)" name="studyModesHome" defaultValue={filtersData?.studyModesHome?.join(", ") || ""} />
                  
                  <Input label="Streams / Categories" name="streams" defaultValue={filtersData?.streams?.join(", ") || ""} />
                  <Input label="Courses / Degrees" name="courses" defaultValue={filtersData?.courses?.join(", ") || ""} />
                  
                  <Input label="Exams Accepted" name="exams" defaultValue={filtersData?.exams?.join(", ") || ""} />
                  <Input label="Institute Types" name="instituteTypes" defaultValue={filtersData?.instituteTypes?.join(", ") || ""} />
                  
                  <Input label="Accreditations" name="accreditations" defaultValue={filtersData?.accreditations?.join(", ") || ""} />
                  <Input label="Fees Ranges (Homepage Dropdown)" name="feesHome" defaultValue={filtersData?.feesHome?.join(", ") || ""} />
                  
                  <Input label="Countries" name="countries" defaultValue={filtersData?.countries?.join(", ") || ""} />
                  <Input label="States" name="states" defaultValue={filtersData?.states?.join(", ") || ""} />
                </div>
                
                <div className="grid grid-cols-1 gap-6">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">Specializations</label>
                    <textarea 
                      name="specializations" 
                      rows="3" 
                      className="w-full p-3 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      defaultValue={filtersData?.specializations?.join(", ") || ""}
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">State to Districts Mapping (JSON format)</label>
                    <textarea 
                      name="stateDistricts" 
                      rows="6" 
                      className="w-full p-3 border border-gray-300 rounded-lg font-mono text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      defaultValue={JSON.stringify(filtersData?.stateDistricts || {}, null, 2)}
                    />
                    <p className="text-[10px] text-gray-400">Example: {"{ \"Delhi\": [\"New Delhi\", \"South Delhi\"], \"Uttarakhand\": [\"Dehradun\"] }"}</p>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-semibold text-gray-700">Fee Presets (JSON format)</label>
                    <textarea 
                      name="feePresets" 
                      rows="5" 
                      className="w-full p-3 border border-gray-300 rounded-lg font-mono text-xs bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                      defaultValue={JSON.stringify(filtersData?.feePresets || [], null, 2)}
                    />
                    <p className="text-[10px] text-gray-400">Example: {"[ { \"label\": \"Under ₹1 Lakh\", \"value\": \"0-1\" }, { \"label\": \"₹1–3 Lakh\", \"value\": \"1-3\" } ]"}</p>
                  </div>
                </div>

                <Button type="submit" loading={updateFiltersMutation.isPending}>
                  <RiSaveLine /> Save Filters Config
                </Button>
              </form>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;