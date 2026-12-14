// Motor de música de fondo sintetizada con WebAudio.
// Es una melodía original de pueblo tranquilo estilo GBA (onda cuadrada y
// triangular), en bucle y a volumen bajo. No usa archivos de audio externos.
export const MUSIC_VOLUME = 0.15;

const STEP_SECONDS = 60 / 112 / 2; // corcheas a 112 BPM
const CHORDS = [
  { bass: 130.81, notes: [523.25, 659.25, 783.99, 659.25] }, // C
  { bass: 110.0, notes: [440.0, 523.25, 659.25, 523.25] }, // Am
  { bass: 87.31, notes: [349.23, 440.0, 523.25, 440.0] }, // F
  { bass: 98.0, notes: [392.0, 493.88, 587.33, 493.88] }, // G
];
const MELODY = [
  0, -1, 1, 2, 1, -1, 0, -1,
  2, -1, 1, 0, 1, -1, -1, -1,
  0, -1, 1, 2, 3, -1, 2, 1,
  2, -1, 1, -1, 0, -1, -1, -1,
];

let audioContext = null;
let masterGain = null;
let schedulerTimer = null;
let nextStepTime = 0;
let currentStep = 0;

function ensureContext() {
  if (!audioContext) {
    audioContext = new AudioContext();
    masterGain = audioContext.createGain();
    masterGain.gain.value = MUSIC_VOLUME;
    masterGain.connect(audioContext.destination);
  }
  return audioContext;
}

function playTone({ frequency, startTime, duration, type, volume }) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  oscillator.connect(gain).connect(masterGain);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.05);
}

function scheduleStep(step, startTime) {
  const bar = Math.floor(step / 8) % CHORDS.length;
  const chord = CHORDS[bar];
  const positionInBar = step % 8;

  if (positionInBar === 0 || positionInBar === 4) {
    playTone({
      frequency: chord.bass,
      startTime,
      duration: STEP_SECONDS * 3.4,
      type: "triangle",
      volume: 0.5,
    });
  }
  if (positionInBar % 2 === 0) {
    playTone({
      frequency: chord.notes[(positionInBar / 2) % chord.notes.length] / 2,
      startTime,
      duration: STEP_SECONDS * 1.7,
      type: "triangle",
      volume: 0.16,
    });
  }

  const melodyIndex = MELODY[step % MELODY.length];
  if (melodyIndex >= 0) {
    playTone({
      frequency: chord.notes[melodyIndex],
      startTime,
      duration: STEP_SECONDS * 1.85,
      type: "square",
      volume: 0.11,
    });
  }
}

function scheduler() {
  while (nextStepTime < audioContext.currentTime + 0.18) {
    scheduleStep(currentStep, nextStepTime);
    nextStepTime += STEP_SECONDS;
    currentStep += 1;
  }
}

export async function startMusic() {
  const context = ensureContext();
  await context.resume();
  if (schedulerTimer) return;
  currentStep = 0;
  nextStepTime = context.currentTime + 0.06;
  scheduler();
  schedulerTimer = window.setInterval(scheduler, 80);
}

export async function stopMusic() {
  if (schedulerTimer) {
    window.clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  if (audioContext && audioContext.state === "running") {
    await audioContext.suspend();
  }
}

export function isMusicPlaying() {
  return Boolean(schedulerTimer && audioContext?.state === "running");
}
