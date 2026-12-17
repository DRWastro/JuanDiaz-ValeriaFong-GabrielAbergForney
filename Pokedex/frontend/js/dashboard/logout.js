import { clearSession } from "../core/session.js";

// Botón CLOSE BOX: cierra la sesión y vuelve al acceso.
export function initLogout() {
  document.querySelector("#logout-button").addEventListener("click", () => {
    clearSession();
    window.location.href = "index.html";
  });
}
