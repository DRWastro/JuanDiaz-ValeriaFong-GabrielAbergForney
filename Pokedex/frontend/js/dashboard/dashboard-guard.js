import { getSession, trainerDisplayName } from "../core/session.js";

// Protección de dashboard.html: sin sesión, de vuelta al login.
export function requireSession() {
  const session = getSession();
  if (!session) {
    window.location.replace("index.html");
    return null;
  }
  const trainerName = document.querySelector("#trainer-name");
  if (trainerName) {
    trainerName.textContent = trainerDisplayName(session);
  }
  return session;
}
