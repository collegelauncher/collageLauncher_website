import api from "@/services/axios";

// ── TICKETS ──────────────────────────────────────────────────────────────────

export const getTickets = async (params) => {
  const response = await api.get("/super-admin/support/tickets", { params });
  return response.data.data;
};

export const getTicketById = async (id) => {
  const response = await api.get(`/super-admin/support/tickets/${id}`);
  return response.data.data;
};

export const createTicket = async (data) => {
  const response = await api.post("/super-admin/support/tickets", data);
  return response.data.data;
};

export const updateTicketStatus = async (id, status) => {
  if (!id) throw new Error("Ticket ID is required");
  const response = await api.patch(`/super-admin/support/tickets/${id}/status`, { status });
  return response.data.data;
};

export const assignTicket = async (id, assignedToId) => {
  const response = await api.patch(`/super-admin/support/tickets/${id}/assign`, { assignedToId });
  return response.data.data;
};

export const addTicketReply = async (id, data) => {
  const response = await api.post(`/super-admin/support/tickets/${id}/reply`, data);
  return response.data.data;
};

export const deleteTicket = async (id) => {
  const response = await api.delete(`/super-admin/support/tickets/${id}`);
  return response.data.data;
};

export const exportTickets = async (params) => {
  const response = await api.get("/super-admin/support/tickets/export", {
    params: { ...params, format: "csv" },
    responseType: "blob",
  });
  return response.data;
};

// ── QUERIES ───────────────────────────────────────────────────────────────────

export const getQueries = async (params) => {
  const response = await api.get("/super-admin/support/queries", { params });
  return response.data.data;
};

export const getQueryById = async (id) => {
  const response = await api.get(`/super-admin/support/queries/${id}`);
  return response.data.data;
};

export const addQueryReply = async (id, data) => {
  const response = await api.post(`/super-admin/support/queries/${id}/reply`, data);
  return response.data.data;
};

export const updateQueryStatus = async (id, status) => {
  if (!id) throw new Error("Query ID is required");
  const response = await api.patch(`/super-admin/support/queries/${id}/status`, { status });
  return response.data.data;
};

export const assignQuery = async (id, assignedToId) => {
  if (!id) throw new Error("Query ID is required");
  const response = await api.patch(`/super-admin/support/queries/${id}/assign`, { assignedToId });
  return response.data.data;
};

export const deleteQuery = async (id) => {
  if (!id) throw new Error("Query ID is required");
  const response = await api.delete(`/super-admin/support/queries/${id}`);
  return response.data.data;
};

export const exportQueries = async (params) => {
  const response = await api.get("/super-admin/support/queries/export", {
    params: { ...params, format: "csv" },
    responseType: "blob",
  });
  return response.data;
};
