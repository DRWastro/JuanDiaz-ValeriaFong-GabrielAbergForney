import { API_ROUTES, BOX_SIZE } from "../config/api-config.js";
import { apiRequest } from "../core/http-client.js";

// Solo llamadas de Pokémon contra el contrato del plan (Persona 2).
export function fetchPokemonBox(offset, { signal } = {}) {
  const params = new URLSearchParams({ limit: String(BOX_SIZE), offset: String(offset) });
  return apiRequest(`${API_ROUTES.pokemonList}?${params}`, { signal });
}

export function searchPokemon(query, { signal } = {}) {
  const params = new URLSearchParams({ q: query });
  return apiRequest(`${API_ROUTES.pokemonSearch}?${params}`, { signal });
}
