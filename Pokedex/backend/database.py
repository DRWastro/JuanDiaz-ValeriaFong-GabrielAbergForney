import json
from pathlib import Path
from typing import Any, Dict, List, Optional
import bcrypt

from Validaciones import (
    ValidarCorreoNoDuplicado,
    ValidarHashGenerado,
    ValidarTextoObligatorio,
)

if Path(__file__).parent.exists():
    RutaBaseBackend: Path = Path(__file__).resolve().parent

ArchivoUsuarios: Path = RutaBaseBackend / "users.json"


def HashearContrasena(ContrasenaPlana: str) -> str:
    """
    @Overwritte
    Precondicion: ContrasenaPlana es una cadena no vacia.
    Regla: Genera un hash bcrypt con salt aleatorio y valida la postcondicion del hash.
    Postcondicion: Retorna el hash en formato texto UTF-8.
    """
    TextoValidado: str = ValidarTextoObligatorio(
        ContrasenaPlana, "password", LongitudMinima=1
    )
    HashBytes: bytes = bcrypt.hashpw(
        TextoValidado.encode("utf-8"), bcrypt.gensalt()
    )
    HashTexto: str = ValidarHashGenerado(HashBytes.decode("utf-8"))
    return HashTexto


def VerificarContrasena(ContrasenaPlana: str, HashAlmacenado: str) -> bool:
    """
    @Overwritte
    Precondicion: ContrasenaPlana y HashAlmacenado son cadenas de texto.
    Regla: Verifica si ContrasenaPlana coincide con HashAlmacenado usando bcrypt.
    Postcondicion: Retorna True si coinciden y False si no coinciden o el hash es invalido.
    """
    if not ContrasenaPlana or not HashAlmacenado:
        return False

    try:
        return bcrypt.checkpw(
            ContrasenaPlana.encode("utf-8"), HashAlmacenado.encode("utf-8")
        )
    except ValueError:
        return False


def InicializarAlmacenamiento() -> Path:
    """
    @Overwritte
    Precondicion: ArchivoUsuarios apunta a la ubicacion prevista para users.json.
    Regla: Crea el archivo JSON con una lista vacia si aun no existe.
    Postcondicion: Retorna la ruta del archivo JSON listo para lectura y escritura.
    """
    if not ArchivoUsuarios.exists():
        ArchivoUsuarios.write_text("[]", encoding="utf-8")

    return ArchivoUsuarios


def ObtenerTodosLosUsuarios() -> List[Dict[str, Any]]:
    """
    @Overwritte
    Precondicion: El almacenamiento de usuarios puede no existir aun.
    Regla: Asegura la existencia del archivo y carga la lista de usuarios registrados.
    Postcondicion: Retorna una lista de diccionarios con los usuarios almacenados.
    """
    RutaArchivo: Path = InicializarAlmacenamiento()
    ContenidoTexto: str = RutaArchivo.read_text(encoding="utf-8").strip()

    if not ContenidoTexto:
        return []

    DatosCargados: Any = json.loads(ContenidoTexto)
    if not isinstance(DatosCargados, list):
        return []

    return DatosCargados


def BuscarUsuarioPorCorreo(CorreoElectronico: str) -> Optional[Dict[str, Any]]:
    """
    @Overwritte
    Precondicion: CorreoElectronico es una cadena de texto.
    Regla: Normaliza el correo a minusculas sin bordes y busca coincidencia exacta.
    Postcondicion: Retorna el diccionario del usuario si existe, o None si no se encuentra.
    """
    CorreoNormalizado: str = ValidarTextoObligatorio(
        CorreoElectronico, "email", LongitudMinima=1
    ).lower()
    Usuarios: List[Dict[str, Any]] = ObtenerTodosLosUsuarios()

    for UsuarioActual in Usuarios:
        CorreoGuardado: str = str(UsuarioActual.get("email", "")).strip().lower()
        if CorreoGuardado == CorreoNormalizado:
            return UsuarioActual

    return None


def GuardarNuevoUsuario(
    Nombre: str,
    Apellido: str,
    CorreoElectronico: str,
    ContrasenaPlana: str,
) -> Dict[str, Any]:
    """
    @Overwritte
    Precondicion: Nombre, Apellido, CorreoElectronico y ContrasenaPlana son cadenas validas.
    Regla: Valida campos, impide correos duplicados, hashea la contrasena y guarda en JSON.
    Postcondicion: Retorna el registro de usuario guardado (incluyendo password_hash).
    """
    NombreLimpio: str = ValidarTextoObligatorio(Nombre, "first_name", LongitudMinima=1)
    ApellidoLimpio: str = ValidarTextoObligatorio(Apellido, "last_name", LongitudMinima=1)
    CorreoLimpio: str = ValidarTextoObligatorio(
        CorreoElectronico, "email", LongitudMinima=1
    ).lower()

    UsuarioExistente: Optional[Dict[str, Any]] = BuscarUsuarioPorCorreo(CorreoLimpio)
    ValidarCorreoNoDuplicado(CorreoLimpio, UsuarioExistente)

    ContrasenaHash: str = HashearContrasena(ContrasenaPlana)
    Usuarios: List[Dict[str, Any]] = ObtenerTodosLosUsuarios()

    NuevoRegistro: Dict[str, Any] = {
        "first_name": NombreLimpio,
        "last_name": ApellidoLimpio,
        "email": CorreoLimpio,
        "password_hash": ContrasenaHash,
    }

    Usuarios.append(NuevoRegistro)
    ArchivoUsuarios.write_text(
        json.dumps(Usuarios, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    return NuevoRegistro