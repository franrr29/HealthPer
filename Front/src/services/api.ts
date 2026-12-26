import axios from "axios";
import type { AxiosError } from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const api = axios.create({ baseURL, withCredentials: true, headers: { "X-Requested-With": "XMLHttpRequest" } });

// a 401 on these means bad credentials, not an expired session
const PUBLIC_AUTH_ROUTES = ["auth/login", "auth/register", "auth/try-demo"];

function isPublicAuthRoute(url: string | undefined): boolean {
  const path = (url ?? "").replace(/^\/+/, "");

  return PUBLIC_AUTH_ROUTES.some((route) => path.startsWith(route));
}

// full page navigation also resets react state and the query cache
function logout(): void {
  localStorage.removeItem("isAuthenticated");

  if (window.location.pathname !== "/login") {
    window.location.href = "/login";
  }
}

// the api renews active sessions on its own, so a 401 means the session is over
api.interceptors.response.use(
  (response) => response,

  (error: AxiosError) => {
    if (error.response?.status === 401 && !isPublicAuthRoute(error.config?.url)) {
      logout();
    }

    return Promise.reject(error);
  }
);

export default api;
