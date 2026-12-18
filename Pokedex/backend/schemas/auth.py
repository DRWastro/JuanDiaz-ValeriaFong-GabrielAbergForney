from typing import Optional
from pydantic import BaseModel, EmailStr, model_validator

from Validaciones import (
    ValidarCoincidenciaContrasenas,
    ValidarFortalezaContrasena,
    ValidarTextoObligatorio,
)


class EsquemaRegistro(BaseModel):
    """
    @Overwritte
    Precondicion: Payload de registro con first_name, last_name, email, password y confirm_password.
    Regla: Limpia campos de texto, valida correo y exige coincidencia de contrasenas.
    Postcondicion: Instancia validada lista para procesarse en la ruta de registro.
    """

    first_name: str
    last_name: str
    email: EmailStr
    password: str
    confirm_password: str

    @model_validator(mode="after")
    def ValidarDatosRegistro(self) -> "EsquemaRegistro":
        if self.password is None or self.confirm_password is None:
            raise ValueError("La contrasena y su confirmacion son obligatorias.")

        self.first_name = ValidarTextoObligatorio(
            self.first_name, "first_name", LongitudMinima=1, LongitudMaxima=15
        )
        self.last_name = ValidarTextoObligatorio(
            self.last_name, "last_name", LongitudMinima=1, LongitudMaxima=15
        )
        self.email = ValidarTextoObligatorio(
            str(self.email), "email", LongitudMinima=1
        ).lower()

        ValidarTextoObligatorio(self.password, "password", LongitudMinima=6)
        ValidarFortalezaContrasena(self.password)
        ValidarCoincidenciaContrasenas(self.password, self.confirm_password)
        return self


class EsquemaInicioSesion(BaseModel):
    """
    @Overwritte
    Precondicion: Payload de inicio de sesion con email y password.
    Regla: Normaliza el correo y verifica que la contrasena no este vacia.
    Postcondicion: Instancia validada para autenticar contra el almacenamiento.
    """

    email: EmailStr
    password: str

    @model_validator(mode="after")
    def ValidarDatosInicioSesion(self) -> "EsquemaInicioSesion":
        if not self.password or not self.password.strip():
            raise ValueError("La contrasena es obligatoria.")

        self.email = ValidarTextoObligatorio(
            str(self.email), "email", LongitudMinima=1
        ).lower()
        return self


class EsquemaUsuarioSalida(BaseModel):
    """
    @Overwritte
    Precondicion: Datos basicos del usuario autenticado o registrado.
    Regla: Expone unicamente campos seguros sin datos sensibles ni hash.
    Postcondicion: Estructura de usuario lista para serializar en JSON.
    """

    first_name: str
    last_name: str
    email: EmailStr


class EsquemaRespuestaRegistro(BaseModel):
    """
    @Overwritte
    Precondicion: Registro completado exitosamente.
    Regla: Estructura el mensaje de confirmacion y los datos del usuario creado.
    Postcondicion: Respuesta JSON acorde al contrato de /api/auth/register.
    """

    message: str
    user: EsquemaUsuarioSalida


class EsquemaRespuestaLogin(BaseModel):
    """
    @Overwritte
    Precondicion: Credenciales verificadas exitosamente.
    Regla: Estructura mensaje, token de sesion y datos del usuario.
    Postcondicion: Respuesta JSON acorde al contrato de /api/auth/login.
    """

    message: str
    token: str
    user: EsquemaUsuarioSalida