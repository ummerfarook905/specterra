import api from "./axiosInstance";

export const uploadImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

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
