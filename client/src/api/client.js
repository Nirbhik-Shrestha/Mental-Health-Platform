import axios from "axios";

// One client for every API call. The session lives in an httpOnly cookie set by the
// server, so no token is stored in the browser. In dev, Vite proxies /api to the
// server; set VITE_API_URL when the API is hosted elsewhere.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "/api",
  withCredentials: true,
  // Required by the server for cookie-authenticated changes (CSRF protection).
  headers: { "X-Requested-With": "aashraya" },
});

let onSessionExpired = () => {};
let hasSession = false;

export const setSessionExpiredHandler = (handler) => {
  onSessionExpired = handler;
};

/** Called by the auth provider so a 401 only counts as "expired" for a signed-in user. */
export const setHasSession = (value) => {
  hasSession = value;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && hasSession) onSessionExpired();
    return Promise.reject(error);
  }
);

/** The server's error message, or a fallback for network failures. */
export const errorMessage = (error, fallback) => error?.response?.data?.error ?? fallback;

/** Field-level validation errors as { fieldName: message }. */
export const fieldErrors = (error) =>
  Object.fromEntries((error?.response?.data?.details ?? []).map(({ path, message }) => [path, message]));

export default api;
