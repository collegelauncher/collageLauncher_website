"use client";
import { useState, useMemo } from "react";
import { FormGroup, Toggle } from "./Modal";
import apiClient from "@/services/apiClient";
import { useToast } from "@/components/ui/Toast";
import { Country, State, City } from "country-state-city";
import { CustomDropdown } from "@/components/common/CustomDropdown";

interface FormFormData {
  name: string;
  mobile: string;
  email: string;
  stream: string;
  level: string;
  country: string;
  state: string;
  city: string;
  onlineDegree: boolean;
  whatsappUpdates: boolean;
}

const initialFormData: FormFormData = {
  name: "",
  mobile: "",
  email: "",
  stream: "",
  level: "",
  country: "IN",
  state: "",
  city: "",
  onlineDegree: false,
  whatsappUpdates: false,
};

export function CallbackForm({ onSubmit, collegeName }: { onSubmit: () => void; collegeName: string }) {
  const [formData, setFormData] = useState<FormFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(() => formData.country ? State.getStatesOfCountry(formData.country) : [], [formData.country]);
  const cities = useMemo(() => formData.country && formData.state ? City.getCitiesOfState(formData.country, formData.state) : [], [formData.country, formData.state]);

  const handleChange = (field: keyof FormFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const messageText = `
Preferred Stream: ${formData.stream || "Not Specified"}
Preferred Level: ${formData.level || "Not Specified"}
Country: ${countries.find(c => c.isoCode === formData.country)?.name || formData.country || "Not Specified"}
State: ${states.find(s => s.isoCode === formData.state)?.name || formData.state || "Not Specified"}
City: ${formData.city || "Not Specified"}
Interested in Online Degree: ${formData.onlineDegree ? "Yes" : "No"}
WhatsApp Updates Enabled: ${formData.whatsappUpdates ? "Yes" : "No"}
      `.trim();

      await apiClient.post("/public/query", {
        name: formData.name,
        email: formData.email,
        phone: formData.mobile,
        subject: `Call Request - ${collegeName || "General College Inquiry"}`,
        message: messageText,
        category: "admissions"
      });

      showToast("Your callback request has been submitted successfully!", "success");
      setFormData(initialFormData);
      onSubmit();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to submit callback request. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <FormGroup label="Full Name">
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="Enter your full name"
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        />
      </FormGroup>

      <FormGroup label="Mobile Number">
        <div className="flex">
          <span className="inline-flex items-center px-3 border border-r-0 border-border bg-secondary rounded-l-lg text-sm text-muted-foreground">
            +91
          </span>
          <input
            type="tel"
            value={formData.mobile}
            onChange={(e) => handleChange("mobile", e.target.value)}
            placeholder="Enter mobile number"
            className="flex-1 px-3 py-2 border border-border rounded-r-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
            required
          />
        </div>
      </FormGroup>

      <FormGroup label="Email Address">
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          placeholder="Enter email address"
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        />
      </FormGroup>

      <FormGroup label="Preferred Stream">
        <select
          value={formData.stream}
          onChange={(e) => handleChange("stream", e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
        >
          <option value="">Select Stream</option>
          <option value="engineering">Engineering</option>
          <option value="management">Management</option>
          <option value="science">Science</option>
          <option value="arts">Arts</option>
          <option value="commerce">Commerce</option>
        </select>
      </FormGroup>

      <FormGroup label="Preferred Level">
        <select
          value={formData.level}
          onChange={(e) => handleChange("level", e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
        >
          <option value="">Select Level</option>
          <option value="undergraduate">Undergraduate</option>
          <option value="postgraduate">Postgraduate</option>
          <option value="diploma">Diploma</option>
          <option value="doctoral">Doctoral</option>
        </select>
      </FormGroup>

      <div className="grid grid-cols-1 gap-3 mb-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-600 block mb-1">Country</label>
          <CustomDropdown
            value={countries.find((c) => c.isoCode === formData.country)?.name || ""}
            onChange={(val) => {
              const selected = countries.find((c) => c.name === val);
              setFormData(p => ({
                ...p,
                country: selected?.isoCode || "",
                state: "",
                city: ""
              }));
            }}
            options={countries.map((c) => c.name)}
            placeholder="Country"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-600 block mb-1">State</label>
          <CustomDropdown
            value={states.find((s) => s.isoCode === formData.state)?.name || ""}
            onChange={(val) => {
              const selected = states.find((s) => s.name === val);
              setFormData(p => ({
                ...p,
                state: selected?.isoCode || "",
                city: ""
              }));
            }}
            options={states.map((s) => s.name)}
            placeholder="State"
            disabled={!formData.country}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-600 block mb-1">City</label>
          <CustomDropdown
            value={formData.city}
            onChange={(val) => {
              setFormData(p => ({ ...p, city: val }));
            }}
            options={cities.map((c) => c.name)}
            placeholder="City"
            disabled={!formData.state}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-4 mb-6">
        <Toggle
          checked={formData.onlineDegree}
          onChange={(checked) => handleChange("onlineDegree", checked)}
          label="Interested in Online Degree"
        />
        <Toggle
          checked={formData.whatsappUpdates}
          onChange={(checked) => handleChange("whatsappUpdates", checked)}
          label="Enable WhatsApp updates"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-3 rounded-lg font-semibold text-sm hover:bg-primary transition-colors flex items-center justify-center disabled:opacity-75"
      >
        {isSubmitting ? "Submitting..." : "Request Callback"}
      </button>
    </form>
  );
}

export function EligibilityForm({ onSubmit, collegeName }: { onSubmit: () => void; collegeName: string }) {
  const [formData, setFormData] = useState<FormFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(() => formData.country ? State.getStatesOfCountry(formData.country) : [], [formData.country]);
  const cities = useMemo(() => formData.country && formData.state ? City.getCitiesOfState(formData.country, formData.state) : [], [formData.country, formData.state]);

  const handleChange = (field: keyof FormFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const messageText = `
Preferred Stream: ${formData.stream || "Not Specified"}
Preferred Level: ${formData.level || "Not Specified"}
Country: ${countries.find(c => c.isoCode === formData.country)?.name || formData.country || "Not Specified"}
State: ${states.find(s => s.isoCode === formData.state)?.name || formData.state || "Not Specified"}
City: ${formData.city || "Not Specified"}
Interested in Online Degree: ${formData.onlineDegree ? "Yes" : "No"}
WhatsApp Updates Enabled: ${formData.whatsappUpdates ? "Yes" : "No"}
      `.trim();

      await apiClient.post("/public/query", {
        name: formData.name,
        email: formData.email,
        phone: formData.mobile,
        subject: `Eligibility Check - ${collegeName || "General College Inquiry"}`,
        message: messageText,
        category: "admissions"
      });

      showToast("Your eligibility check request has been submitted successfully!", "success");
      setFormData(initialFormData);
      onSubmit();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to submit eligibility check. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <FormGroup label="Full Name">
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="Enter your full name"
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        />
      </FormGroup>

      <FormGroup label="Mobile Number">
        <div className="flex">
          <span className="inline-flex items-center px-3 border border-r-0 border-border bg-secondary rounded-l-lg text-sm text-muted-foreground">
            +91
          </span>
          <input
            type="tel"
            value={formData.mobile}
            onChange={(e) => handleChange("mobile", e.target.value)}
            placeholder="Enter mobile number"
            className="flex-1 px-3 py-2 border border-border rounded-r-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
            required
          />
        </div>
      </FormGroup>

      <FormGroup label="Email Address">
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          placeholder="Enter email address"
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        />
      </FormGroup>

      <FormGroup label="Preferred Stream">
        <select
          value={formData.stream}
          onChange={(e) => handleChange("stream", e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
        >
          <option value="">Select Stream</option>
          <option value="engineering">Engineering</option>
          <option value="management">Management</option>
          <option value="science">Science</option>
          <option value="arts">Arts</option>
          <option value="commerce">Commerce</option>
        </select>
      </FormGroup>

      <FormGroup label="Preferred Level">
        <select
          value={formData.level}
          onChange={(e) => handleChange("level", e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
        >
          <option value="">Select Level</option>
          <option value="undergraduate">Undergraduate</option>
          <option value="postgraduate">Postgraduate</option>
          <option value="diploma">Diploma</option>
          <option value="doctoral">Doctoral</option>
        </select>
      </FormGroup>

      <div className="grid grid-cols-1 gap-3 mb-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-600 block mb-1">Country</label>
          <CustomDropdown
            value={countries.find((c) => c.isoCode === formData.country)?.name || ""}
            onChange={(val) => {
              const selected = countries.find((c) => c.name === val);
              setFormData(p => ({
                ...p,
                country: selected?.isoCode || "",
                state: "",
                city: ""
              }));
            }}
            options={countries.map((c) => c.name)}
            placeholder="Country"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-600 block mb-1">State</label>
          <CustomDropdown
            value={states.find((s) => s.isoCode === formData.state)?.name || ""}
            onChange={(val) => {
              const selected = states.find((s) => s.name === val);
              setFormData(p => ({
                ...p,
                state: selected?.isoCode || "",
                city: ""
              }));
            }}
            options={states.map((s) => s.name)}
            placeholder="State"
            disabled={!formData.country}
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-semibold text-gray-600 block mb-1">City</label>
          <CustomDropdown
            value={formData.city}
            onChange={(val) => {
              setFormData(p => ({ ...p, city: val }));
            }}
            options={cities.map((c) => c.name)}
            placeholder="City"
            disabled={!formData.state}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 mt-4 mb-6">
        <Toggle
          checked={formData.onlineDegree}
          onChange={(checked) => handleChange("onlineDegree", checked)}
          label="Interested in Online Degree"
        />
        <Toggle
          checked={formData.whatsappUpdates}
          onChange={(checked) => handleChange("whatsappUpdates", checked)}
          label="Enable WhatsApp updates"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-3 rounded-lg font-semibold text-sm hover:bg-primary transition-colors flex items-center justify-center disabled:opacity-75"
      >
        {isSubmitting ? "Submitting..." : "Check Eligibility"}
      </button>
    </form>
  );
}

export function BrochureForm({ 
  onSubmit, 
  collegeName, 
  collegeId 
}: { 
  onSubmit: () => void; 
  collegeName: string; 
  collegeId: string; 
}) {
  const [formData, setFormData] = useState<FormFormData>(initialFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();

  const handleChange = (field: keyof FormFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await apiClient.post("/public/leads", {
        name: formData.name,
        email: formData.email,
        phone: formData.mobile,
        source: "website",
        courseInterest: formData.stream,
        collegeInterest: collegeId ? [collegeId] : [],
        message: `Requested brochure download for ${collegeName}.`
      });

      showToast("Brochure requested successfully! Downloading...", "success");

      const link = document.createElement("a");
      link.href = "/sample_brochure.pdf";
      link.setAttribute("download", `${collegeName.replace(/\s+/g, "_")}_Brochure.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();

      setFormData(initialFormData);
      onSubmit();
    } catch (err: any) {
      showToast(err.response?.data?.message || "Failed to request brochure. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-6">
      <FormGroup label="Full Name">
        <input
          type="text"
          value={formData.name}
          onChange={(e) => handleChange("name", e.target.value)}
          placeholder="Enter your full name"
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        />
      </FormGroup>

      <FormGroup label="Mobile Number">
        <div className="flex">
          <span className="inline-flex items-center px-3 border border-r-0 border-border bg-secondary rounded-l-lg text-sm text-muted-foreground">
            +91
          </span>
          <input
            type="tel"
            value={formData.mobile}
            onChange={(e) => handleChange("mobile", e.target.value)}
            placeholder="Enter mobile number"
            className="flex-1 px-3 py-2 border border-border rounded-r-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
            required
          />
        </div>
      </FormGroup>

      <FormGroup label="Email Address">
        <input
          type="email"
          value={formData.email}
          onChange={(e) => handleChange("email", e.target.value)}
          placeholder="Enter email address"
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        />
      </FormGroup>

      <FormGroup label="Preferred Stream">
        <select
          value={formData.stream}
          onChange={(e) => handleChange("stream", e.target.value)}
          className="w-full px-3 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm text-slate-800"
          required
        >
          <option value="">Select Stream</option>
          <option value="engineering">Engineering</option>
          <option value="management">Management</option>
          <option value="science">Science</option>
          <option value="arts">Arts</option>
          <option value="commerce">Commerce</option>
        </select>
      </FormGroup>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-primary text-white py-3 rounded-lg font-semibold text-sm hover:bg-primary transition-colors flex items-center justify-center disabled:opacity-75 cursor-pointer mt-4"
      >
        {isSubmitting ? "Submitting..." : "⬇ Download Brochure"}
      </button>
    </form>
  );
}
