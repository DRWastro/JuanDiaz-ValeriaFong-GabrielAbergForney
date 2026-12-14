import { isMusicPlaying, startMusic, stopMusic } from "./music-engine.js";

// Botón y preferencia de música. El navegador no permite audio automático,
// así que la música arranca en la primera interacción del usuario y la
// preferencia se recuerda entre index.html y dashboard.html.
const STORAGE_KEY = "pokedex.music.enabled";

function musicEnabled() {
  return sessionStorage.getItem(STORAGE_KEY) !== "false";
}

export function initMusicToggle() {
  const button = document.querySelector("#music-toggle");
  if (!button) return;

  function render() {
    const enabled = musicEnabled();
    button.textContent = enabled ? "♪ MÚSICA ON" : "♪ MÚSICA OFF";
    button.setAttribute("aria-pressed", String(enabled));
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
