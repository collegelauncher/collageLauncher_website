import api from "./axios";

export const apiGet = async (url, params = {}) => {
  const res = await api.get(url, { params });
  return res.data;
};

export const apiPost = async (url, data) => {
  const res = await api.post(url, data);
  return res.data;
};

export const apiPut = async (url, data = {}) => {
  const res = await api.put(url, data);
  return res.data;
};

export const apiDelete = async (url, id) => {
  const res = await api.delete(id ? `${url}/${id}` : url);
  return res.data;
};
