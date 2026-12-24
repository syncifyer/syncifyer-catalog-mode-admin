import axios, { AxiosError } from "axios";
import { toast } from "@syncifyer/react";
import { appConfig, isEmbedded, standaloneAuth } from "src/config/appConfig";
import { __ } from "src/i18n";

interface WpErrorResponse {
  code?: string;
  message?: string;
}

const apiClient = axios.create({
  baseURL: appConfig.rest_url,
  timeout: 30000,
  withCredentials: isEmbedded,
  auth: standaloneAuth,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

apiClient.interceptors.request.use((config) => {
  if (appConfig.nonce) config.headers.set("X-WP-Nonce", appConfig.nonce);
  return config;
});

// Every API error is shown once here (pages don't show it again).
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<WpErrorResponse>) => {
    if (axios.isCancel(error)) return Promise.reject(error);
    const data = error.response?.data;
    let message: string;
    if (!navigator.onLine) {
      message = __("No internet connection. Please check your network and try again.", "syncifyer-catalog-mode");
    } else if (data?.code === "rest_cookie_invalid_nonce") {
      message = __("Your session has expired. Please reload the page.", "syncifyer-catalog-mode");
    } else if (error.response?.status === 401 || error.response?.status === 403) {
      message = __("You are not allowed to do this.", "syncifyer-catalog-mode");
    } else {
      message = data?.message || __("Something went wrong. Please try again.", "syncifyer-catalog-mode");
    }
    toast.error(message);
    return Promise.reject(error);
  },
);

export default apiClient;
