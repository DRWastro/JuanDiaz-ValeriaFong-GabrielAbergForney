import { capitalize, formatHeight, formatPokedexId, formatWeight } from "../shared/format.js";

// Panel izquierdo "PkMn DATA": pinta el Pokémon seleccionado.
// El ancho de cada barra de stat se expresa con clases CSS por tramos de 5%,
// para no meter estilos en línea desde JavaScript.
const STAT_LABELS = {
  hp: "PS",
  attack: "ATAQUE",
  defense: "DEFENSA",
  "special-attack": "AT. ESP.",
  "special-defense": "DEF. ESP.",
  speed: "VELOC.",
};

function statWidthClass(value) {
  const percent = Math.max(0, Math.min(100, Math.round((value / 180) * 100)));
  return `stat-row__bar--${Math.round(percent / 5) * 5}`;
}

function renderTypes(types) {
  const container = document.querySelector("#detail-types");
  container.replaceChildren(
    ...types.map((type) => {
      const badge = document.createElement("span");
      badge.className = "type-badge";
      badge.dataset.type = type.toLowerCase();
      badge.textContent = type;
      return badge;
    }),
  );
}

function renderAbilities(abilities) {
  const list = document.querySelector("#detail-abilities");
  if (!abilities.length) {
    const item = document.createElement("li");
    item.className = "is-empty";
    item.textContent = "Pulsa A o haz clic para cargar";
    list.replaceChildren(item);
    return;
  }
  list.replaceChildren(
    ...abilities.map((ability) => {
      const item = document.createElement("li");
      item.textContent = capitalize(ability);
      return item;
    }),
  );
}

function renderStats(stats) {
  const container = document.querySelector("#detail-stats");
  if (!stats.length) {
    container.replaceChildren();
    return;
  }
  container.replaceChildren(
    ...stats.map((stat) => {
      const row = document.createElement("div");
      row.className = "stat-row";

      const name = document.createElement("span");
      name.className = "stat-row__name";
      name.textContent = STAT_LABELS[stat.name] ?? capitalize(stat.name);

      const value = document.createElement("span");
      value.className = "stat-row__value";
      value.textContent = String(stat.value);

      const track = document.createElement("span");
      track.className = "stat-row__track";
      const bar = document.createElement("span");
      bar.className = `stat-row__bar ${statWidthClass(stat.value)}`;
      track.append(bar);

      row.append(name, value, track);
      return row;
    }),
  );
}

export function renderPokemonDetail(pokemon) {
  const image = document.querySelector("#detail-image");
  const empty = document.querySelector("#detail-empty");

  document.querySelector("#detail-id").textContent = formatPokedexId(pokemon?.id);
  document.querySelector("#detail-name").textContent = pokemon ? capitalize(pokemon.name) : "—";
  document.querySelector("#detail-height").textContent = formatHeight(pokemon?.height);
  document.querySelector("#detail-weight").textContent = formatWeight(pokemon?.weight);

  if (pokemon?.image) {
    image.src = pokemon.image;
    image.alt = `Sprite de ${capitalize(pokemon.name)}`;
    image.hidden = false;
    empty.hidden = true;
  } else {
    image.removeAttribute("src");
    image.alt = "";
    image.hidden = true;
    empty.hidden = false;
    empty.textContent = pokemon
      ? "Este Pokémon no trae sprite en la respuesta."
      : "Selecciona un Pokémon de la caja.";
  }

  renderTypes(pokemon?.types ?? []);
  renderAbilities(pokemon?.abilities ?? []);
  renderStats(pokemon?.stats ?? []);
}
