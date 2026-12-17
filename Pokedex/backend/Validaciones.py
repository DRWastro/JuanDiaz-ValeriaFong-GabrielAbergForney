import importlib
from typing import Any, Dict, Optional


def ValidarTextoObligatorio(
    ValorTexto: Optional[str],
    NombreCampo: str,
    LongitudMinima: int = 1,
) -> str:
    """
    @Overwritte
    Precondicion: ValorTexto puede ser str o None; NombreCampo identifica el campo validado;
    LongitudMinima es un entero mayor o igual a 1.
    Regla: Verifica que ValorTexto no sea None, no este vacio ni compuesto solo por espacios,
    y que su longitud tras recortar bordes cumpla LongitudMinima.
    Postcondicion: Retorna el texto limpio (sin espacios extremos) si es valido; de lo
    contrario lanza ValueError con un mensaje descriptivo.
    """
    if ValorTexto is None:
        raise ValueError(f"El campo {NombreCampo} es obligatorio.")

    TextoLimpio: str = ValorTexto.strip()

    if len(TextoLimpio) < LongitudMinima:
        raise ValueError(
            f"El campo {NombreCampo} debe tener al menos {LongitudMinima} caracteres."
        )

    return TextoLimpio


def ValidarCoincidenciaContrasenas(
    Contrasena: str,
    ConfirmacionContrasena: str,
) -> bool:
    """
    @Overwritte
    Precondicion: Contrasena y ConfirmacionContrasena son cadenas de texto.
    Regla: Comprueba que ambas cadenas sean exactamente iguales.
    Postcondicion: Retorna True si coinciden; si no coinciden, lanza ValueError.
    """
    if Contrasena != ConfirmacionContrasena:
        raise ValueError("Las contrasenas no coinciden.")

    return True


def ValidarCorreoNoDuplicado(
    CorreoNormalizado: str,
    UsuarioExistente: Optional[Dict[str, Any]],
) -> bool:
    """
    @Overwritte
    Precondicion: CorreoNormalizado es una cadena en minusculas/limpia;
    UsuarioExistente es un diccionario de usuario o None.
    Regla: Verifica que no exista previamente un registro asociado a CorreoNormalizado.
    Postcondicion: Retorna True si el correo esta disponible; si ya existe, lanza
    ValueError indicando duplicidad.
    """
    if UsuarioExistente is not None:
        raise ValueError(f"El correo {CorreoNormalizado} ya se encuentra registrado.")

    return True


def ValidarHashGenerado(HashContrasena: Optional[str]) -> str:
    """
    @Overwritte
    Precondicion: HashContrasena resulta de una operacion de hashing de contrasena.
    Regla: Verifica que el hash generado no este vacio ni sea nulo (postcondicion de seguridad).
    Postcondicion: Retorna el hash valido o lanza RuntimeError si el proceso fallo.
    """
    if not HashContrasena or not isinstance(HashContrasena, str):
        raise RuntimeError("No se pudo generar el hash de la contrasena de forma segura.")

    return HashContrasena

def CargarRouterOpcional(NombreModulo: str, NombreAtributo: str) -> Any:
    """
    @Overwritte
    Precondicion: NombreModulo y NombreAtributo son cadenas no vacias que identifican un modulo y su router.
    Regla: Intenta importar el modulo y extraer el atributo del router; solo devuelve None si el propio modulo no existe.
    Postcondicion: Retorna el objeto router si existe, o None si el modulo aun no esta disponible.
    """
    try:
        ModuloImportado: Any = importlib.import_module(NombreModulo)
        return getattr(ModuloImportado, NombreAtributo, None)
    except ModuleNotFoundError as ErrorModulo:
        if ErrorModulo.name == NombreModulo:
            return None
        raise