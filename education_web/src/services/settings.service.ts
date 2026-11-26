import apiClient from "./apiClient";

export const settingsService = {
  getGeneralSettings: async () => {
    const response = await apiClient.get("/public/settings/general");
    return response.data.data;
  }
};
