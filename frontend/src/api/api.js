import axios from "axios";

const API_BASE_URL = "http://127.0.0.1:8000";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export const askSmartBI = async (question) => {
  const response = await api.post("/agents/smartbi", {
    query: question
  });
  return response.data;
};

export const registerClient = async (data) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const loginClient = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

export const logoutClient = () => {
  localStorage.removeItem("access_token");
};

export default api;