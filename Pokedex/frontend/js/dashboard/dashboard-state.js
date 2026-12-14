// Estado compartido del dashboard, separado del render y de la API.
export const dashboardState = {
  offset: 0,
  pokemon: [],
  selectedIndex: -1,
  searchQuery: "",
  isSearching: false,
};

export function selectedPokemon() {
  return dashboardState.pokemon[dashboardState.selectedIndex] ?? null;
}

export function setPokemonList(pokemon, { selectFirst = true } = {}) {
  dashboardState.pokemon = pokemon;
  dashboardState.selectedIndex = selectFirst && pokemon.length ? 0 : -1;
}

export function replacePokemon(updated) {
  const index = dashboardState.pokemon.findIndex((item) => item.id === updated.id);
  if (index >= 0) dashboardState.pokemon[index] = updated;
  return index;
}
