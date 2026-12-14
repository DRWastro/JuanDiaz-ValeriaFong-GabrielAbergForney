// Configuración única de conexión con FastAPI.
// Si el frontend se sirve desde el mismo servidor (puerto 8000) usa ese origen;
// en cualquier otro caso apunta al backend local acordado en el plan.
const isServedByBackend = window.location.port === "8000";

export const API_BASE_URL = isServedByBackend
  ? window.location.origin
  : "http://127.0.0.1:8000";

export const API_ROUTES = Object.freeze({
  register: "/api/auth/register",
  login: "/api/auth/login",
  pokemonList: "/api/pokemon",
  pokemonSearch: "/api/pokemon/search",
});

export const BOX_SIZE = 30;
