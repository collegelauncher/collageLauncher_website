import api from "@/services/axios";

export const getInvoices = async (params) => {
  const response = await api.get("/super-admin/invoices", { params });
  return response.data.data;
};

export const getInvoiceById = async (id) => {
  const response = await api.get(`/super-admin/invoices/${id}`);
  return response.data.data;
};

export const getInvoiceStats = async () => {
  const response = await api.get("/super-admin/invoices/stats");
  return response.data.data;
};

export const createInvoice = async (data) => {
  const response = await api.post("/super-admin/invoices", data);
  return response.data.data;
};

export const updateInvoiceStatus = async (id, status) => {
  const response = await api.patch(`/super-admin/invoices/${id}/status`, { status });
  return response.data.data;
};

export const downloadInvoice = async (id) => {
  const response = await api.get(`/super-admin/invoices/${id}/download`);
  return response.data.data;
};

export const exportInvoices = async (params) => {
  const response = await api.get("/super-admin/invoices/export", {
    params: { ...params, format: "csv" },
    responseType: "blob"
  });
  return response.data;
};