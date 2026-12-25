import api from "./axiosInstance";
import { compressImage } from "../utils/compressImage";

// Images over 1 MB are compressed in the browser before upload
export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", await compressImage(file));

  const response = await api.post("/upload", formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  return response.data.data.image;
};

// Uploads are stored as "/uploads/<file>" on the backend's origin.
export const getUploadUrl = (path) =>
  path ? new URL(path, api.defaults.baseURL).href : "";
