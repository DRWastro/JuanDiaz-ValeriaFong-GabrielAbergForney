import { BOX_SIZE } from "../config/api-config.js";

// Navegación entre cajas de 30, como las cajas del PC (1–30, 31–60, …).
export function initBoxPagination({ onChange }) {
  const previous = document.querySelector("#box-previous");
  const next = document.querySelector("#box-next");
  const range = document.querySelector("#box-range");

  function render(offset, { isSearch = false } = {}) {
    range.textContent = isSearch ? "BUSCAR" : `${offset + 1}–${offset + BOX_SIZE}`;
    previous.disabled = isSearch || offset <= 0;
    next.disabled = isSearch;
  }

  previous.addEventListener("click", () => onChange(-BOX_SIZE));
  next.addEventListener("click", () => onChange(BOX_SIZE));
  return { render };
}
