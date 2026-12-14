from typing import Any, List, Optional
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from routers.auth import RouterAuth
from Validaciones import CargarRouterOpcional


def Main(EjecutarServidor: bool = False) -> FastAPI:
    HostServidor: str = "127.0.0.1"
    PuertoServidor: int = 8000
    OrigenesPermitidos: List[str] = ["*"]

    AplicacionFastAPI: FastAPI = FastAPI(
        title="API Pokedex y Autenticacion",
        version="1.0.0",
    )

    AplicacionFastAPI.add_middleware(
        CORSMiddleware,
        allow_origins=OrigenesPermitidos,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    AplicacionFastAPI.include_router(RouterAuth)

    RouterPokemon: Optional[Any] = CargarRouterOpcional(
        "routers.pokemon", "RouterPokemon"
    )
    if RouterPokemon is not None:
        AplicacionFastAPI.include_router(RouterPokemon)

    if EjecutarServidor:
        uvicorn.run(
            AplicacionFastAPI,
            host=HostServidor,
            port=PuertoServidor,
            reload=False,
        )

    return AplicacionFastAPI


AplicacionFastAPI: FastAPI = Main(EjecutarServidor=False)
app: FastAPI = AplicacionFastAPI


if __name__ == "__main__":
    Main(EjecutarServidor=True)