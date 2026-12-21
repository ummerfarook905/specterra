import api from "./axiosInstance";

// Main content, with the active features and certifications
export const getAbout = async () => {
  const response = await api.get("/about");
  return response.data;
};

export const updateAbout = async (payload) => {
  const response = await api.put("/about", payload);
  return response.data;
};

// Feature cards and certifications have the same endpoints
const createItemApi = (path) => ({
  getAll: async () => (await api.get(`${path}/admin`)).data,
  create: async (payload) => (await api.post(path, payload)).data,
  update: async (id, payload) => (await api.put(`${path}/${id}`, payload)).data,
  remove: async (id) => (await api.delete(`${path}/${id}`)).data,
});

export const featuresApi = createItemApi("/about/features");
export const certificationsApi = createItemApi("/about/certifications");
