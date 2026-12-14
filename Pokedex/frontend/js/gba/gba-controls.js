// Controles físicos de la GBA del dashboard: cruceta, A y B.
// También traduce las flechas del teclado a la misma navegación.
const MOVE_OFFSETS = { left: -1, right: 1, up: -6, down: 6 };

export function initGbaControls({ onMove, onConfirm, onCancel }) {
  document.querySelectorAll("[data-gba-move]").forEach((button) => {
    button.addEventListener("click", () => onMove(MOVE_OFFSETS[button.dataset.gbaMove]));
  });

  document.querySelector("#gba-button-a").addEventListener("click", onConfirm);
  document.querySelector("#gba-button-b").addEventListener("click", onCancel);

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTyping = target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
    if (isTyping) return;

    const keyMoves = {
      ArrowLeft: MOVE_OFFSETS.left,
      ArrowRight: MOVE_OFFSETS.right,
      ArrowUp: MOVE_OFFSETS.up,
      ArrowDown: MOVE_OFFSETS.down,
    };
    if (event.key in keyMoves) {
      event.preventDefault();
      onMove(keyMoves[event.key]);
    }
  });
}
