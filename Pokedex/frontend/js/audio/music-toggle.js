import { isMusicPlaying, startMusic, stopMusic } from "./music-engine.js";

// Botón y preferencia de música. El navegador no permite audio automático,
// así que la música arranca en la primera interacción del usuario y la
// preferencia se recuerda entre index.html y dashboard.html.
const STORAGE_KEY = "pokedex.music.enabled";

function musicEnabled() {
  return sessionStorage.getItem(STORAGE_KEY) !== "false";
}

const ICON_ON = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`;
const ICON_OFF = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;

export function initMusicToggle() {
  const button = document.querySelector("#music-toggle");
  if (!button) return;

  function render() {
    const enabled = musicEnabled();
    const label = enabled ? "Desactivar música" : "Activar música";
    button.innerHTML = enabled ? ICON_ON : ICON_OFF;
    button.setAttribute("aria-pressed", String(enabled));
    button.setAttribute("aria-label", label);
    button.setAttribute("title", label);
    button.classList.toggle("is-off", !enabled);
  }

  async function startIfEnabled() {
    if (musicEnabled() && !isMusicPlaying()) {
      try {
        await startMusic();
      } catch {
        // Si el navegador bloquea el audio, el botón permite reintentarlo.
      }
    }
  }

  button.addEventListener("click", async () => {
    const nextEnabled = !musicEnabled();
    sessionStorage.setItem(STORAGE_KEY, String(nextEnabled));
    render();
    if (nextEnabled) await startIfEnabled();
    else await stopMusic();
  });

  document.addEventListener("pointerdown", startIfEnabled, { once: true });
  document.addEventListener("keydown", startIfEnabled, { once: true });
  document.addEventListener("visibilitychange", async () => {
    if (document.hidden) await stopMusic();
    else await startIfEnabled();
  });

  render();
}
