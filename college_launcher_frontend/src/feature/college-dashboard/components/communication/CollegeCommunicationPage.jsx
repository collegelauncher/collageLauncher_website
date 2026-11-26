"use client";

import { useSendBulkEmail, useSendBulkWhatsApp } from "../../hooks/useCollegeCommunication";
import BulkEmailForm from "./BulkEmailForm";
import BulkWhatsappForm from "./BulkWhatsappForm";
import { useState } from "react";

const CollegeCommunicationPage = ({ defaultTab = "email" }) => {
  const { mutate: sendBulkEmail, isPending: isEmailSending } = useSendBulkEmail();
  const { mutate: sendBulkWhatsApp, isPending: isWhatsAppSending } = useSendBulkWhatsApp();

  const [activeTab, setActiveTab] = useState(defaultTab); // email or whatsapp

  const handleEmailSubmit = (data) => {
    sendBulkEmail(data, {
      onSuccess: () => {
        alert("Email sent successfully!");
      },
      onError: (error) => {
        console.error("Failed to send email:", error);
        alert("Failed to send email. Please try again.");
      }
    });
  };

  const handleWhatsAppSubmit = (data) => {
    sendBulkWhatsApp(data, {
      onSuccess: () => {
        alert("WhatsApp message sent successfully!");
      },
      onError: (error) => {
        console.error("Failed to send WhatsApp message:", error);
        alert("Failed to send WhatsApp message. Please try again.");
      }
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          College Communication
        </h1>
        <div className="flex items-center gap-4">
          {/* Tabs */}
          <button 
            onClick={() => setActiveTab("email")}
            className={`px-4 py-2 bg-${activeTab === "email" ? "blue-600" : "blue-50"} text-${activeTab === "email" ? "white" : "blue-600"} rounded hover:bg-blue-100 transition-colors`}
          >
            Email
          </button>
          <button 
            onClick={() => setActiveTab("whatsapp")}
            className={`px-4 py-2 bg-${activeTab === "whatsapp" ? "green-600" : "green-50"} text-${activeTab === "whatsapp" ? "white" : "green-600"} rounded hover:bg-green-100 transition-colors`}
          >
            WhatsApp
          </button>
        </div>
      </div>

      {/* Email Form */}
      {activeTab === "email" && (
        <BulkEmailForm 
          onSubmit={handleEmailSubmit}
          isLoading={isEmailSending}
        />
      )}

      {/* WhatsApp Form */}
      {activeTab === "whatsapp" && (
        <BulkWhatsappForm 
          onSubmit={handleWhatsAppSubmit}
          isLoading={isWhatsAppSending}
        />
      )}
    </div>
  );
};

export default CollegeCommunicationPage;