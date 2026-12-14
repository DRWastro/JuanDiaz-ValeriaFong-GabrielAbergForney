// Formato de datos para mostrar en pantalla. Sin acceso al DOM ni a la API.
export function capitalize(value) {
  const text = String(value ?? "").replaceAll("-", " ").trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "—";
}

export function formatPokedexId(id) {
  return Number.isFinite(Number(id)) ? `No.${String(id).padStart(3, "0")}` : "No.???";
}

// PokéAPI entrega altura en decímetros y peso en hectogramos, siempre como
// enteros (Bulbasaur: 7 y 69). Si el backend ya los convierte a m/kg llegan
// con decimales (0.7 y 6.9) y se muestran tal cual.
export function formatHeight(height) {
  const value = Number(height);
  if (!Number.isFinite(value) || value <= 0) return "—";
  const meters = Number.isInteger(value) ? value / 10 : value;
  return `${meters.toFixed(1)} m`;
}

export function formatWeight(weight) {
  const value = Number(weight);
  if (!Number.isFinite(value) || value <= 0) return "—";
  const kilos = Number.isInteger(value) ? value / 10 : value;
  return `${kilos.toFixed(1)} kg`;
}
