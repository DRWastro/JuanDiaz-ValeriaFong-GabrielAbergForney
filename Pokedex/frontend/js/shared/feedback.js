// Mensajes de estado/error compartidos por auth y dashboard.
export function showFeedback(element, message, { isError = false } = {}) {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle("feedback--error", isError);
  element.hidden = false;
}

export function hideFeedback(element) {
  if (!element) return;
  element.textContent = "";
  element.hidden = true;
}
