import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig
} from "axios";
import type { ApiResponse, RefreshData } from "../types/api";
import { clearSession, getAccessToken, getRefreshToken, setSession } from "./auth";

export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

type RetryableRequestConfig = InternalAxiosRequestConfig & { _retry?: boolean };

export const api: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

let refreshPromise: Promise<string> | null = null;

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

async function refreshAccessToken(): Promise<string> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error("Missing refresh token");
  }

  const response = await axios.post<ApiResponse<RefreshData>>(
    `${BASE_URL}/api/v1/auth/refresh`,
    { refresh_token: refreshToken }
  );

  const payload = response.data.data;
  const newAccessToken = payload.access_token ?? payload.token;
  if (!newAccessToken) {
    throw new Error("Refresh response does not contain access token");
  }

  const newRefreshToken = payload.refresh_token ?? refreshToken;
  setSession(newAccessToken, newRefreshToken);

  return newAccessToken;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isUnauthorized = error.response?.status === 401;
    const isRefreshCall = originalRequest.url?.includes("/api/v1/auth/refresh");

    if (!isUnauthorized || isRefreshCall || originalRequest._retry) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      originalRequest.headers.Authorization = `Bearer ${newToken}`;
      return api(originalRequest);
    } catch (refreshError) {
      clearSession();
      return Promise.reject(refreshError);
    }
  }
);
