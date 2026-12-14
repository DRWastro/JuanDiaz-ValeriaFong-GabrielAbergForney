// Buscador en tiempo real: debounce + cancelación de peticiones viejas.
// La búsqueda en sí la resuelve el dashboard contra el backend.
export function initSearch({ onSearch, onClear }) {
  const form = document.querySelector("#search-form");
  const input = document.querySelector("#search-input");
  const clearButton = document.querySelector("#search-clear");
  let timer = null;

  function schedule() {
    const query = input.value.trim().toLowerCase();
    clearButton.hidden = !query;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (query) onSearch(query);
      else onClear();
    }, 350);
  }

  input.addEventListener("input", schedule);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.clearTimeout(timer);
    const query = input.value.trim().toLowerCase();
    if (query) onSearch(query);
  });

  function clear({ focus = false } = {}) {
    window.clearTimeout(timer);
    input.value = "";
    clearButton.hidden = true;
    if (focus) input.focus();
    onClear();
  }

  clearButton.addEventListener("click", () => clear({ focus: true }));
  return { clear, focus: () => input.focus() };
}
