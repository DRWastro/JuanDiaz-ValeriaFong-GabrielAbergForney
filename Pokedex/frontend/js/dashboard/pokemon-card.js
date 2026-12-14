import { capitalize } from "../shared/format.js";

// Crea una tarjeta/sprite de la caja. No sabe nada de la API ni del estado global.
export function createPokemonCard(pokemon, { isSelected, onSelect }) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "pokemon-card";
  card.classList.toggle("is-selected", isSelected);
  card.dataset.pokemonId = String(pokemon.id);
  card.setAttribute("aria-pressed", String(isSelected));
  card.title = capitalize(pokemon.name);
  card.setAttribute("aria-label", `${capitalize(pokemon.name)}, número ${pokemon.id}`);

  const id = document.createElement("span");
  id.className = "pokemon-card__id";
  id.textContent = `#${pokemon.id}`;

  if (pokemon.image) {
    const image = document.createElement("img");
    image.className = "pokemon-card__image";
    image.src = pokemon.image;
    image.alt = "";
    image.loading = "lazy";
    card.append(id, image);
  } else {
    const placeholder = document.createElement("span");
    placeholder.className = "pokemon-card__placeholder";
    placeholder.textContent = "?";
    card.append(id, placeholder);
  }

  const name = document.createElement("span");
  name.className = "pokemon-card__name";
  name.textContent = pokemon.name;
  card.append(name);

  card.addEventListener("click", () => onSelect(pokemon));
  return card;
}
