import asyncio
import re
from typing import Any, Dict, List, Optional

import httpx
from fastapi import APIRouter, HTTPException, Query, status

from schemas.pokemon import PokemonDetail, PokemonStat, PokemonSummary

POKEAPI_BASE_URL = "https://pokeapi.co/api/v2/pokemon"
REQUEST_TIMEOUT = httpx.Timeout(15.0, connect=10.0)
MAX_CONCURRENT_REQUESTS = 5
HTTP_LIMITS = httpx.Limits(
    max_connections=MAX_CONCURRENT_REQUESTS,
    max_keepalive_connections=MAX_CONCURRENT_REQUESTS,
)
VALID_QUERY_PATTERN = re.compile(r"^[a-z0-9-]+$")

RouterPokemon: APIRouter = APIRouter(prefix="/api/pokemon", tags=["Pokemon"])

_pokemon_names_cache: Optional[List[str]] = None
_pokemon_detail_cache: Dict[str, PokemonDetail] = {}


def _cache_pokemon_detail(detail: PokemonDetail) -> PokemonDetail:
    """Almacena en cache el detalle por ID y nombre para acelerar consultas repetidas."""
    _pokemon_detail_cache[str(detail.id)] = detail
    _pokemon_detail_cache[detail.name.lower()] = detail
    return detail


def _detail_to_summary(detail: PokemonDetail) -> PokemonSummary:
    """Convierte un PokemonDetail en PokemonSummary respetando el contrato del listado."""
    return PokemonSummary(
        id=detail.id,
        name=detail.name,
        image=detail.image,
        types=detail.types,
        height=detail.height,
        weight=detail.weight,
    )


def _normalize_query(raw_query: str) -> str:
    """Limpia y normaliza la consulta de busqueda (nombre o ID)."""
    cleaned = raw_query.strip().lower()
    if not cleaned:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Debe ingresar un nombre o ID de Pokemon para buscar.",
        )

    # Permite busquedas como "mr. mime" o "ho oh" normalizandolas al formato de PokeAPI.
    normalized = re.sub(r"\.\s+", "-", cleaned).rstrip(".")
    normalized = re.sub(r"\s+", "-", normalized)

    if not VALID_QUERY_PATTERN.match(normalized) or normalized.startswith("-") or normalized.endswith("-"):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pokemon '{raw_query.strip()}' no encontrado.",
        )

    if normalized.isdigit():
        pokemon_id = int(normalized)
        if pokemon_id <= 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Pokemon '{raw_query.strip()}' no encontrado.",
            )
        return str(pokemon_id)

    return normalized


def _extract_image(sprites: Dict[str, Any]) -> Optional[str]:
    """Prioriza el sprite ligero (~1 KB) para carga rapida; cae a artwork oficial si falta."""
    if sprites.get("front_default"):
        return sprites["front_default"]

    other = sprites.get("other") or {}
    official_artwork = other.get("official-artwork") or {}
    if official_artwork.get("front_default"):
        return official_artwork["front_default"]

    home = other.get("home") or {}
    return home.get("front_default")


def _parse_pokemon_summary(data: Dict[str, Any]) -> PokemonSummary:
    """Convierte la respuesta cruda de PokeAPI al modelo resumido."""
    types = [
        entry["type"]["name"]
        for entry in data.get("types", [])
        if isinstance(entry, dict) and isinstance(entry.get("type"), dict) and entry["type"].get("name")
    ]
    return PokemonSummary(
        id=int(data["id"]),
        name=str(data["name"]),
        image=_extract_image(data.get("sprites") or {}),
        types=types,
        height=int(data.get("height", 0)),
        weight=int(data.get("weight", 0)),
    )


def _parse_pokemon_detail(data: Dict[str, Any]) -> PokemonDetail:
    """Convierte la respuesta cruda de PokeAPI al modelo detallado."""
    summary = _parse_pokemon_summary(data)
    abilities = [
        entry["ability"]["name"]
        for entry in data.get("abilities", [])
        if isinstance(entry, dict) and isinstance(entry.get("ability"), dict) and entry["ability"].get("name")
    ]
    stats = [
        PokemonStat(
            name=str(entry["stat"]["name"]),
            base_stat=int(entry.get("base_stat", 0)),
            value=int(entry.get("base_stat", 0)),
        )
        for entry in data.get("stats", [])
        if isinstance(entry, dict) and isinstance(entry.get("stat"), dict) and entry["stat"].get("name")
    ]
    return PokemonDetail(
        **summary.model_dump(),
        abilities=abilities,
        stats=stats,
    )


async def _fetch_json(
    client: httpx.AsyncClient,
    url: str,
    params: Optional[Dict[str, Any]] = None,
    allow_not_found: bool = False,
) -> Optional[Dict[str, Any]]:
    """Realiza una solicitud GET a PokeAPI encapsulando timeouts y errores HTTP."""
    try:
        response = await client.get(url, params=params)
    except httpx.TimeoutException as exc:
        raise HTTPException(
            status_code=status.HTTP_504_GATEWAY_TIMEOUT,
            detail="Tiempo de espera agotado al consultar PokeAPI.",
        ) from exc
    except httpx.HTTPError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="No se pudo establecer comunicacion con PokeAPI.",
        ) from exc

    if response.status_code == status.HTTP_404_NOT_FOUND and allow_not_found:
        return None

    if response.status_code >= 400:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"PokeAPI respondio con un error inesperado (codigo {response.status_code}).",
        )

    try:
        return response.json()
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="PokeAPI devolvio una respuesta JSON invalida.",
        ) from exc


async def _get_pokemon_names_index(client: httpx.AsyncClient) -> List[str]:
    """Carga y guarda en cache la lista de nombres de PokeAPI para busquedas parciales."""
    global _pokemon_names_cache
    if _pokemon_names_cache is not None:
        return _pokemon_names_cache

    payload = await _fetch_json(
        client,
        POKEAPI_BASE_URL,
        params={"limit": 1500, "offset": 0},
    )
    results = (payload or {}).get("results", [])
    _pokemon_names_cache = [
        str(item["name"]).lower()
        for item in results
        if isinstance(item, dict) and item.get("name")
    ]
    return _pokemon_names_cache


async def _resolve_pokemon_detail(raw_query: str) -> PokemonDetail:
    """Busca un Pokemon por coincidencia exacta (nombre o ID) o prefijo parcial."""
    normalized = _normalize_query(raw_query)

    cached = _pokemon_detail_cache.get(normalized)
    if cached is not None:
        return cached

    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT, limits=HTTP_LIMITS) as client:
        data = await _fetch_json(
            client,
            f"{POKEAPI_BASE_URL}/{normalized}",
            allow_not_found=True,
        )

        # Si no hay coincidencia exacta y la busqueda es texto parcial, busca por prefijo/subcadena.
        if data is None and not normalized.isdigit() and len(normalized) >= 2:
            names = await _get_pokemon_names_index(client)
            matched_name = next(
                (name for name in names if name.startswith(normalized)),
                None,
            ) or next(
                (name for name in names if normalized in name),
                None,
            )
            if matched_name is not None:
                cached_match = _pokemon_detail_cache.get(matched_name)
                if cached_match is not None:
                    return cached_match
                data = await _fetch_json(
                    client,
                    f"{POKEAPI_BASE_URL}/{matched_name}",
                    allow_not_found=True,
                )

    if data is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Pokemon '{raw_query.strip()}' no encontrado.",
        )

    return _cache_pokemon_detail(_parse_pokemon_detail(data))


@RouterPokemon.get(
    "",
    response_model=List[PokemonSummary],
    status_code=status.HTTP_200_OK,
    summary="Listar Pokemon",
)
async def list_pokemon(
    limit: int = Query(
        default=20,
        ge=1,
        le=100,
        description="Cantidad de Pokemon a devolver (entre 1 y 100).",
    ),
    offset: int = Query(
        default=0,
        ge=0,
        description="Cantidad de resultados iniciales a omitir.",
    ),
) -> List[PokemonSummary]:
    """Devuelve el listado paginado de Pokemon con sus datos basicos desde PokeAPI."""
    async with httpx.AsyncClient(timeout=REQUEST_TIMEOUT, limits=HTTP_LIMITS) as client:
        listing = await _fetch_json(
            client,
            POKEAPI_BASE_URL,
            params={"limit": limit, "offset": offset},
        )
        entries = (listing or {}).get("results", [])
        if not entries:
            return []

        semaphore = asyncio.Semaphore(MAX_CONCURRENT_REQUESTS)

        async def fetch_entry(entry: Dict[str, Any]) -> Optional[PokemonSummary]:
            name = str(entry.get("name", "")).strip().lower()
            cached_detail = _pokemon_detail_cache.get(name) if name else None
            if cached_detail is not None:
                return _detail_to_summary(cached_detail)

            url = entry.get("url")
            if not url:
                return None
            async with semaphore:
                detail_data = await _fetch_json(client, str(url), allow_not_found=True)
                if detail_data is None:
                    return None
                detail = _cache_pokemon_detail(_parse_pokemon_detail(detail_data))
                return _detail_to_summary(detail)

        fetched = await asyncio.gather(*(fetch_entry(item) for item in entries))

    return [pokemon for pokemon in fetched if pokemon is not None]


@RouterPokemon.get(
    "/search",
    response_model=PokemonDetail,
    status_code=status.HTTP_200_OK,
    summary="Buscar Pokemon en tiempo real",
)
async def search_pokemon(
    q: str = Query(
        default="",
        description="Nombre (exacto o parcial) o ID del Pokemon a buscar.",
    ),
) -> PokemonDetail:
    """Busca un Pokemon por nombre o ID y devuelve su detalle completo."""
    return await _resolve_pokemon_detail(q)


@RouterPokemon.get(
    "/{pokemon_ref}",
    response_model=PokemonDetail,
    status_code=status.HTTP_200_OK,
    summary="Obtener detalle de un Pokemon por nombre o ID",
)
async def get_pokemon_by_ref(pokemon_ref: str) -> PokemonDetail:
    """Obtiene el detalle completo de un Pokemon especifico por nombre o ID."""
    return await _resolve_pokemon_detail(pokemon_ref)
