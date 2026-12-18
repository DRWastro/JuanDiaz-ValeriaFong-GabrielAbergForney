import secrets
from typing import Any, Dict, Optional
from fastapi import APIRouter, HTTPException, status

from database import BuscarUsuarioPorCorreo, GuardarNuevoUsuario, VerificarContrasena
from schemas.auth import (
    EsquemaInicioSesion,
    EsquemaRegistro,
    EsquemaRespuestaLogin,
    EsquemaRespuestaRegistro,
    EsquemaUsuarioSalida,
)
from Validaciones import (
    ValidarCoincidenciaContrasenas,
    ValidarFortalezaContrasena,
    ValidarTextoObligatorio,
)

RouterAuth: APIRouter = APIRouter(prefix="/api/auth", tags=["Autenticacion"])


@RouterAuth.post(
    "/register",
    response_model=EsquemaRespuestaRegistro,
    status_code=status.HTTP_201_CREATED,
)
def RegistrarUsuario(DatosRegistro: EsquemaRegistro) -> EsquemaRespuestaRegistro:
    """
    @Overwritte
    Precondicion: DatosRegistro cumple con EsquemaRegistro (first_name, last_name, email, password, confirm_password).
    Regla: Verifica campos obligatorios, coincidencia de contrasenas y no duplicidad de correo, luego guarda con hash.
    Postcondicion: Retorna 201 Created con mensaje y datos basicos del usuario creado.
    """
    try:
        NombreLimpio: str = ValidarTextoObligatorio(
            DatosRegistro.first_name, "first_name", LongitudMinima=1, LongitudMaxima=15
        )
        ApellidoLimpio: str = ValidarTextoObligatorio(
            DatosRegistro.last_name, "last_name", LongitudMinima=1, LongitudMaxima=15
        )
        CorreoLimpio: str = ValidarTextoObligatorio(
            str(DatosRegistro.email), "email", LongitudMinima=1
        ).lower()
        ContrasenaLimpia: str = ValidarTextoObligatorio(
            DatosRegistro.password, "password", LongitudMinima=6
        )
        ValidarFortalezaContrasena(ContrasenaLimpia)
        ConfirmacionLimpia: str = ValidarTextoObligatorio(
            DatosRegistro.confirm_password, "confirm_password", LongitudMinima=6
        )
        ValidarCoincidenciaContrasenas(ContrasenaLimpia, ConfirmacionLimpia)
    except ValueError as ErrorValidacion:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(ErrorValidacion),
        ) from ErrorValidacion

    UsuarioExistente: Optional[Dict[str, Any]] = BuscarUsuarioPorCorreo(CorreoLimpio)
    if UsuarioExistente is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="El correo electronico ya esta registrado.",
        )

    try:
        UsuarioCreado: Dict[str, Any] = GuardarNuevoUsuario(
            Nombre=NombreLimpio,
            Apellido=ApellidoLimpio,
            CorreoElectronico=CorreoLimpio,
            ContrasenaPlana=ContrasenaLimpia,
        )
    except ValueError as ErrorDuplicado:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(ErrorDuplicado),
        ) from ErrorDuplicado

    UsuarioSalida: EsquemaUsuarioSalida = EsquemaUsuarioSalida(
        first_name=UsuarioCreado["first_name"],
        last_name=UsuarioCreado["last_name"],
        email=UsuarioCreado["email"],
    )

    return EsquemaRespuestaRegistro(
        message="Usuario registrado exitosamente.",
        user=UsuarioSalida,
    )


@RouterAuth.post(
    "/login",
    response_model=EsquemaRespuestaLogin,
    status_code=status.HTTP_200_OK,
)
def IniciarSesion(DatosLogin: EsquemaInicioSesion) -> EsquemaRespuestaLogin:
    """
    @Overwritte
    Precondicion: DatosLogin contiene email y password validos segun EsquemaInicioSesion.
    Regla: Verifica que el usuario exista y que password coincida con su hash almacenado.
    Postcondicion: Retorna 200 OK con mensaje, token y datos basicos del usuario, o 401 si falla.
    """
    try:
        CorreoLimpio: str = ValidarTextoObligatorio(
            str(DatosLogin.email), "email", LongitudMinima=1
        ).lower()
        ContrasenaPlana: str = ValidarTextoObligatorio(
            DatosLogin.password, "password", LongitudMinima=1
        )
    except ValueError as ErrorValidacion:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(ErrorValidacion),
        ) from ErrorValidacion

    UsuarioEncontrado: Optional[Dict[str, Any]] = BuscarUsuarioPorCorreo(CorreoLimpio)
    if UsuarioEncontrado is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales invalidas.",
        )

    HashGuardado: str = str(UsuarioEncontrado.get("password_hash", ""))
    if not VerificarContrasena(ContrasenaPlana, HashGuardado):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciales invalidas.",
        )

    TokenSesion: str = secrets.token_urlsafe(32)
    UsuarioSalida: EsquemaUsuarioSalida = EsquemaUsuarioSalida(
        first_name=UsuarioEncontrado["first_name"],
        last_name=UsuarioEncontrado["last_name"],
        email=UsuarioEncontrado["email"],
    )

    return EsquemaRespuestaLogin(
        message="Inicio de sesion exitoso.",
        token=TokenSesion,
        user=UsuarioSalida,
    )