import { useState } from "react";

const BulkEmailForm = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
    recipientType: "all",
    applicationIds: [],
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let newValue;
    if (type === "checkbox") {
      newValue = checked;
    } else if (name === "applicationIds") {
      // Convert comma-separated string to array
      newValue = value.split(",").map((id) => id.trim()).filter((id) => id);
    } else {
      newValue = value;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: newValue,
    }));
    // Clear error for this field
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate
    const newErrors = {};
    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }
    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    }
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    // Call the onSubmit handler with the form data
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Subject
        </label>
        <input
          type="text"
          name="subject"
          value={formData.subject}
          onChange={handleChange}
          className={`block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.subject ? "border-red-500" : ""
          }`}
          placeholder="Enter email subject"
        />
        {errors.subject && (
          <p className="mt-1 text-sm text-red-600">{errors.subject}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Message
        </label>
        <textarea
          name="message"
          value={formData.message}
          onChange={handleChange}
          rows={5}
          className={`block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.message ? "border-red-500" : ""
          }`}
          placeholder="Enter your message here"
        />
        {errors.message && (
          <p className="mt-1 text-sm text-red-600">{errors.message}</p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Recipient Type
        </label>
        <select
          name="recipientType"
          value={formData.recipientType}
          onChange={handleChange}
          className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All</option>
          <option value="applicants">Applicants</option>
          <option value="students">Students</option>
          <option value="agents">Agents</option>
          <option value="staff">Staff</option>
        </select>
      </div>

      {formData.recipientType === "applicants" && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Application IDs (comma-separated)
          </label>
          <input
            type="text"
            name="applicationIds"
            value={formData.applicationIds.join(", ")}
            onChange={handleChange}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="e.g., 1, 2, 3"
          />
        </div>
      )}

      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={() => {
            // Reset form
            setFormData({
              subject: "",
              message: "",
              recipientType: "all",
              applicationIds: [],
            });
          }}
          className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
        >
          Reset
        </button>
        <button
          type="submit"
          className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          disabled={isLoading}
        >
          {isLoading ? "Sending..." : "Send Email"}
        </button>
      </div>
    </form>
  );
};

export default BulkEmailForm;