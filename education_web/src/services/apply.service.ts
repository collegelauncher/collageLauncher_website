import apiClient from "./apiClient";

export const applyService = {
  createOrUpdateDraft: async (items: { collegeId: string; course: string; notes?: string }[]) => {
    const response = await apiClient.post("/student/applications/draft", { items });
    return response.data?.data;
  },

  getDraftSummary: async (draftId: string) => {
    const response = await apiClient.get(`/student/applications/draft/${draftId}`);
    return response.data?.data;
  },

  createPaymentOrder: async (draftId: string) => {
    const response = await apiClient.post(`/student/applications/draft/${draftId}/payment-order`);
    return response.data?.data;
  },

  verifyPayment: async (draftId: string, verifyData: {
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    paymentId: string;
  }) => {
    const response = await apiClient.post(`/student/applications/draft/${draftId}/verify-payment`, verifyData);
    return response.data?.data;
  },

  uploadDocument: async (applicationId: string, file: File, type: string, name: string) => {
    const formData = new FormData();
    formData.append("document", file);
    formData.append("type", type);
    formData.append("name", name);

    const response = await apiClient.post(`/student/applications/${applicationId}/documents`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data?.data;
  },

  getMyApplications: async () => {
    const response = await apiClient.get("/student/applications");
    return response.data?.data?.data || [];
  },
};
