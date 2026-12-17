import { createPokemonCard } from "./pokemon-card.js";

// Render de la caja completa y de su línea de estado.
export function renderPokemonGrid({ pokemon, selectedIndex, onSelect }) {
  const grid = document.querySelector("#pokemon-grid");
  grid.replaceChildren(
    ...pokemon.map((item, index) =>
      createPokemonCard(item, {
        isSelected: index === selectedIndex,
        onSelect: () => onSelect(index),
      }),
    ),
  );
}

export function markSelectedCard(selectedIndex) {
  document.querySelectorAll(".pokemon-card").forEach((card, index) => {
    const isSelected = index === selectedIndex;
    card.classList.toggle("is-selected", isSelected);
    card.setAttribute("aria-pressed", String(isSelected));
    if (isSelected) card.scrollIntoView({ block: "nearest" });
  });
}

export function setGridStatus(message) {
  document.querySelector("#grid-status").textContent = message;
}
