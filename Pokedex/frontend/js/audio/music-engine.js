// Motor de música de fondo usando el archivo de audio local ./assets/bgmusic.mp3
// en bucle y a volumen bajo.
export const MUSIC_VOLUME = 0.15;
const MUSIC_SRC = "./assets/bgmusic.mp3";

let audio = null;

function ensureAudio() {
  if (!audio) {
    audio = new Audio(MUSIC_SRC);
    audio.loop = true;
    audio.volume = MUSIC_VOLUME;
    audio.preload = "auto";
  }
  return audio;
}

export async function startMusic() {
  const player = ensureAudio();
  player.volume = MUSIC_VOLUME;
  await player.play();
}

export async function stopMusic() {
  if (audio && !audio.paused) {
    audio.pause();
  }
}

export function isMusicPlaying() {
  return Boolean(audio && !audio.paused && !audio.ended);
}
