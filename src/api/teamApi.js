import  api  from "./axiosInstance";
import { uploadImage } from "./uploadApi";

export const getTeamMembers = async () => {
  const response = await api.get("/team");
  return response.data;
};

export const getAllTeamMembers = async () => {
  const response = await api.get("/team/admin");
  return response.data;
};

export const getTeamMemberById = async (id) => {
  const response = await api.get(`/team/${id}`);
  return response.data;
};

export const createTeamMember = async (payload) => {
  const response = await api.post("/team", payload);
  return response.data;
};

export const updateTeamMember = async (id, payload) => {
  const response = await api.put(`/team/${id}`, payload);
  return response.data;
};

export const deleteTeamMember = async (id) => {
  const response = await api.delete(`/team/${id}`);
  return response.data;
};

// Compressed to 1 MB or less before upload
export const uploadTeamImage = uploadImage;