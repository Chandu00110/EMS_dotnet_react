import axios from "axios";

const API = axios.create({
  baseURL: "https://localhost:7182/api", // adjust to your backend URL
});

// Add JWT token automatically to requests
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;
