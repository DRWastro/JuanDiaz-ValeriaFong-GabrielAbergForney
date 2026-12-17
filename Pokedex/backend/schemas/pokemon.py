from typing import List, Optional
from pydantic import BaseModel, Field


class PokemonStat(BaseModel):
    """Estadistica base individual de un Pokemon."""

    name: str = Field(..., description="Nombre de la estadistica (hp, attack, defense, etc.)")
    base_stat: int = Field(..., ge=0, description="Valor base de la estadistica")
    value: int = Field(..., ge=0, description="Alias compatible con el normalizador del frontend")


class PokemonSummary(BaseModel):
    """Resumen de un Pokemon para el listado principal."""

    id: int = Field(..., ge=1, description="Identificador unico en la Pokedex")
    name: str = Field(..., description="Nombre del Pokemon")
    image: Optional[str] = Field(
        default=None, description="URL de la imagen oficial o sprite del Pokemon"
    )
    types: List[str] = Field(default_factory=list, description="Tipos elementales del Pokemon")
    height: int = Field(..., ge=0, description="Altura en decimetros segun PokéAPI")
    weight: int = Field(..., ge=0, description="Peso en hectogramos segun PokéAPI")


class PokemonDetail(PokemonSummary):
    """Detalle completo de un Pokemon devuelto por el buscador."""

    abilities: List[str] = Field(
        default_factory=list, description="Lista de habilidades del Pokemon"
    )
    stats: List[PokemonStat] = Field(
        default_factory=list, description="Estadisticas base del Pokemon"
    )
