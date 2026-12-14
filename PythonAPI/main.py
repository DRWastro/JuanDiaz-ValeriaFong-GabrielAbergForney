from fastapi import FastAPI
from pydantic import BaseModel, Field, validator
from typing import Optional, List
from enum import Enum

# Corregido: FastAPI() requiere paréntesis para instanciarse
app = FastAPI()

# Enum para la letra
class Letra(str, Enum):
    A = "A"
    B = "B"
    C = "C"
    F = "F"

# Modelo de entrada (lo que recibe la API)
class EstudianteIn(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=50)
    nota: float = Field(..., ge=0, le=20)
    activo: bool = True

    @validator("nota")
    def nota_valida(cls, v): # Corregido: usar 'v' en lugar de 'y'
        return round(v, 2)

# Modelo de salida (lo que retorna la API)
# Hacemos que herede de EstudianteIn para tener acceso a la 'nota'
class EstudianteOut(EstudianteIn):
    id: int
    letra: str

    # Ejercicio completado: Lógica para calcular la letra
    @property
    def calcular_letra(self) -> str:
        if self.nota >= 17:
            return "A"
        elif self.nota >= 14:
            return "B"
        elif self.nota >= 10:
            return "C"
        else:
            return "F"

# Endpoint de prueba (necesario para ver la API en acción)
@app.post("/estudiantes/", response_model=EstudianteOut)
def crear_estudiante(estudiante: EstudianteIn):
    # Calculamos la letra usando la lógica
    letra_calculada = "A" if estudiante.nota >= 17 else "B" if estudiante.nota >= 14 else "C" if estudiante.nota >= 10 else "F"
    
    # Retornamos el estudiante con un ID simulado y su letra
    return {
        "id": 1,
        "nombre": estudiante.nombre,
        "nota": estudiante.nota,
        "activo": estudiante.activo,
        "letra": letra_calculada
    }