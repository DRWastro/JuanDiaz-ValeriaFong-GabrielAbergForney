import { BOX_SIZE } from "../config/api-config.js";
import { initGbaControls } from "../gba/gba-controls.js";
import { hideFeedback, showFeedback } from "../shared/feedback.js";
import { initBoxPagination } from "./box-pagination.js";
import { dashboardState, replacePokemon, selectedPokemon, setPokemonList } from "./dashboard-state.js";
import { requireSession } from "./dashboard-guard.js";
import { initLogout } from "./logout.js";
import { fetchPokemonBox, searchPokemon } from "./pokemon-api.js";
import { renderPokemonDetail } from "./pokemon-detail.js";
import { markSelectedCard, renderPokemonGrid, setGridStatus } from "./pokemon-grid.js";
import { hasDetailData, normalizePokemon, normalizePokemonList } from "./pokemon-normalizer.js";
import { initSearch } from "./search.js";
import { initMusicToggle } from "../audio/music-toggle.js";

// Punto de entrada de dashboard.html: coordina los módulos, sin pintar
// tarjetas ni hablar HTTP directamente (eso vive en sus archivos).
const feedback = document.querySelector("#dashboard-feedback");
let listController = null;
let detailController = null;

// FastAPI responde 404 con detail "Not Found" cuando la ruta no existe.
// Eso significa que routers/pokemon.py aún no está en el backend, no que
// el Pokémon buscado no exista: el mensaje debe decirlo así de claro.
const MISSING_ROUTER_MESSAGE =
  "El router de Pokémon aún no está en el backend (la ruta respondió 404). " +
  "El registro y el login ya funcionan; falta que la Persona 2 suba routers/pokemon.py.";

function isMissingRoute(error) {
  return error.status === 404 && /not found/i.test(error.message ?? "");
}

const pagination = initBoxPagination({
  onChange(delta) {
    loadBox(Math.max(0, dashboardState.offset + delta));
  },
});

function paintBox(statusMessage) {
  renderPokemonGrid({
    pokemon: dashboardState.pokemon,
    selectedIndex: dashboardState.selectedIndex,
    onSelect: selectPokemon,
  });
  renderPokemonDetail(selectedPokemon());
  setGridStatus(statusMessage);
}

async function loadBox(offset) {
  listController?.abort();
  listController = new AbortController();
  dashboardState.offset = offset;
  dashboardState.isSearching = false;
  dashboardState.searchQuery = "";
  pagination.render(offset);
  hideFeedback(feedback);
  setGridStatus("Cargando caja…");

  try {
    const payload = await fetchPokemonBox(offset, { signal: listController.signal });
    const pokemon = normalizePokemonList(payload);
    setPokemonList(pokemon);
    paintBox(
      pokemon.length
        ? `Caja ${offset + 1}–${offset + BOX_SIZE} · ${pokemon.length} Pokémon`
        : "Esta caja está vacía.",
    );
    if (pokemon.length) loadDetailForSelected();
  } catch (error) {
    if (error.name === "AbortError") return;
    setPokemonList([]);
    paintBox(isMissingRoute(error) ? "Caja no disponible todavía." : "No se pudo cargar la caja.");
    showFeedback(feedback, isMissingRoute(error) ? MISSING_ROUTER_MESSAGE : error.message, {
      isError: true,
    });
  }
}

async function loadDetailForSelected() {
  const current = selectedPokemon();
  if (!current || hasDetailData(current)) return;

  detailController?.abort();
  detailController = new AbortController();
  try {
    const payload = await searchPokemon(String(current.id || current.name), {
      signal: detailController.signal,
    });
    const detailed = normalizePokemon(payload);
    if (!detailed) return;
    replacePokemon(detailed);
    if (selectedPokemon()?.id === detailed.id) renderPokemonDetail(detailed);
  } catch (error) {
    if (error.name !== "AbortError") {
      showFeedback(
        feedback,
        isMissingRoute(error)
          ? MISSING_ROUTER_MESSAGE
          : `No se cargaron los datos completos: ${error.message}`,
        { isError: true },
      );
    }
  }
}

function selectPokemon(index) {
  if (index < 0 || index >= dashboardState.pokemon.length) return;
  dashboardState.selectedIndex = index;
  markSelectedCard(index);
  renderPokemonDetail(selectedPokemon());
  loadDetailForSelected();
}

async function runSearch(query) {
  listController?.abort();
  listController = new AbortController();
  dashboardState.isSearching = true;
  dashboardState.searchQuery = query;
  pagination.render(dashboardState.offset, { isSearch: true });
  hideFeedback(feedback);
  setGridStatus(`Buscando “${query}”…`);

  try {
    const payload = await searchPokemon(query, { signal: listController.signal });
    const pokemon = normalizePokemon(payload);
    if (!pokemon) throw new Error("El backend no devolvió un Pokémon válido.");
    setPokemonList([pokemon]);
    paintBox(`Resultado para “${query}” · pulsa B o LIMPIAR para volver a la caja`);
  } catch (error) {
    if (error.name === "AbortError") return;
    setPokemonList([]);
    paintBox(`Sin resultados para “${query}”.`);
    showFeedback(
      feedback,
      isMissingRoute(error)
        ? MISSING_ROUTER_MESSAGE
        : error.status === 404
          ? `No se encontró ningún Pokémon llamado “${query}”.`
          : error.message,
      { isError: true },
    );
  }
}

const search = initSearch({
  onSearch: runSearch,
  onClear() {
    if (dashboardState.isSearching || dashboardState.searchQuery) {
      loadBox(dashboardState.offset);
    }
  },
});

initGbaControls({
  onMove(delta) {
    if (!dashboardState.pokemon.length) return;
    const next = Math.max(
      0,
      Math.min(dashboardState.pokemon.length - 1, dashboardState.selectedIndex + delta),
    );
    selectPokemon(next);
  },
  onConfirm() {
    loadDetailForSelected();
    document.querySelector("#pokemon-detail").scrollIntoView({ block: "nearest" });
  },
  onCancel() {
    search.clear();
  },
});

initMusicToggle();

if (requireSession()) {
  initLogout();
  loadBox(0);
}
