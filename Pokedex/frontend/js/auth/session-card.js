import { clearSession, getSession, trainerDisplayName } from "../core/session.js";

// Tarjeta de "partida guardada" cuando ya existe una sesión en este navegador.
export function initSessionCard() {
  const card = document.querySelector("#session-card");
  const trainer = document.querySelector("#session-trainer");
  const logout = document.querySelector("#session-logout");
  const session = getSession();

  if (!session) {
    card.hidden = true;
    return;
  }

  trainer.textContent = trainerDisplayName(session);
  card.hidden = false;
  logout.addEventListener("click", () => {
    clearSession();
    card.hidden = true;
  });
}
