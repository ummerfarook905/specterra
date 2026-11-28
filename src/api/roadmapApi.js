
import api from "./axiosInstance";

export const getPublicRoadmap = async () => {
  const response = await api.get("/roadmap");
  return response.data;
};

export const getAllRoadmap = async () => {
  const response = await api.get("/roadmap/admin");
  return response.data;
};

export const createMilestone = async (payload) => {
  const response = await api.post("/roadmap", payload);
  return response.data;
};

export const updateMilestone = async (id, payload) => {
  const response = await api.put(`/roadmap/${id}`, payload);
  return response.data;
};

export const deleteMilestone = async (id) => {
  const response = await api.delete(`/roadmap/${id}`);
  return response.data;
};
