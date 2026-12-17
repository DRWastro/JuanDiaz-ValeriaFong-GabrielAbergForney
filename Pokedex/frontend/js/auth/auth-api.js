import { API_ROUTES } from "../config/api-config.js";
import { apiRequest } from "../core/http-client.js";

// Solo llamadas de autenticación contra el contrato del plan.
export function registerUser(payload) {
  return apiRequest(API_ROUTES.register, { method: "POST", body: payload });
}

export function loginUser(payload) {
  return apiRequest(API_ROUTES.login, { method: "POST", body: payload });
}
