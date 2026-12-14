// Normaliza las respuestas del backend a una sola forma interna.
// Acepta tanto el contrato limpio del plan (types: ["grass"]) como
// estructuras crudas de PokéAPI (types: [{ type: { name: "grass" } }]),
// para que el frontend no se rompa según cómo responda la Persona 2.
function namesFrom(value, nestedKey) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => {
      if (typeof item === "string") return item;
      return item?.[nestedKey]?.name ?? item?.name ?? null;
    })
    .filter(Boolean);
}

function statsFrom(value) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => ({
      name: item?.stat?.name ?? item?.name ?? "",
      value: Number(item?.base_stat ?? item?.value ?? item?.baseStat),
    }))
    .filter((stat) => stat.name && Number.isFinite(stat.value));
}

export function normalizePokemon(raw) {
  if (!raw || typeof raw !== "object") return null;
  const pokemon = raw.pokemon && typeof raw.pokemon === "object" ? raw.pokemon : raw;
  return {
    id: Number(pokemon.id),
    name: String(pokemon.name ?? "desconocido"),
    image: pokemon.image ?? pokemon.sprite ?? pokemon.sprites?.front_default ?? null,
    types: namesFrom(pokemon.types, "type"),
    height: pokemon.height,
    weight: pokemon.weight,
    abilities: namesFrom(pokemon.abilities, "ability"),
    stats: statsFrom(pokemon.stats),
  };
}

export function normalizePokemonList(payload) {
  const list = Array.isArray(payload)
    ? payload
    : payload?.pokemon ?? payload?.results ?? payload?.items ?? [];
  return (Array.isArray(list) ? list : []).map(normalizePokemon).filter(Boolean);
}

export function hasDetailData(pokemon) {
  return Boolean(
    pokemon && (pokemon.types.length || pokemon.abilities.length || pokemon.stats.length),
  );
}
