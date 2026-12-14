import { API_BASE_URL } from "../config/api-config.js";
import { getSession } from "./session.js";

// Cliente HTTP genérico: construye la URL, adjunta el token si existe,
// parsea JSON y convierte cualquier error del backend en un Error legible.
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function extractErrorMessage(payload, status) {
  if (!payload) return `El servidor respondió con error ${status}.`;
  if (typeof payload.detail === "string") return payload.detail;
  if (Array.isArray(payload.detail)) {
    // Formato de validación 422 de FastAPI/Pydantic.
    return payload.detail
      .map((item) => item?.msg ?? "Dato inválido.")
      .join(" ");
  }
  if (typeof payload.message === "string") return payload.message;
  return `El servidor respondió con error ${status}.`;
}

export async function apiRequest(path, { method = "GET", body, signal } = {}) {
  const headers = { Accept: "application/json" };
  const token = getSession()?.token;
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers["Content-Type"] = "application/json";

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers,
      signal,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new ApiError(
      "No se pudo conectar con el backend. Verifica que FastAPI esté corriendo en http://127.0.0.1:8000.",
      0,
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiError(extractErrorMessage(payload, response.status), response.status);
  }
  return payload;
}
