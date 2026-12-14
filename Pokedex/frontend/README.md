# Frontend Pokédex — Persona 3

Frontend en HTML/CSS/JS puro, organizado por contexto. Sin CSS ni JavaScript
dentro de los HTML: cada página solo enlaza sus hojas y su módulo de entrada.

## Cómo correrlo

1. Levanta el backend FastAPI en `http://127.0.0.1:8000` (con CORS habilitado).
2. Sirve esta carpeta con cualquier servidor estático, por ejemplo:

   ```bash
   cd Pokedex/frontend
   python -m http.server 5500
   ```

3. Abre `http://127.0.0.1:5500/index.html`.

> No abras los HTML con doble clic (`file://`): los módulos ES de JavaScript
> necesitan servirse por HTTP.

Si el frontend se sirve desde el propio FastAPI (puerto 8000), usa ese mismo
origen automáticamente. La URL del backend se cambia en un solo lugar:
`js/config/api-config.js`.

## Estructura

```text
frontend/
├── index.html                  # Acceso: login + registro
├── dashboard.html              # Caja de Pokémon post-login
├── css/
│   ├── base.css                # Variables, botones y mensajes comunes
│   ├── gba-frame.css           # Marco Game Boy Advance (morado)
│   ├── auth.css                # Pantalla de acceso
│   ├── dashboard.css           # Encabezado de caja, buscador y layout
│   ├── pokemon-grid.css        # Caja PC y sprites
│   ├── pokemon-detail.css      # Panel PkMn DATA, tipos y stats
│   ├── music-toggle.css        # Botón de música de fondo
│   └── responsive.css          # Ajustes móvil/tablet
└── js/
    ├── config/api-config.js    # URL base y rutas del contrato
    ├── core/
    │   ├── http-client.js      # fetch, token y errores del backend
    │   └── session.js          # Sesión en localStorage
    ├── shared/
    │   ├── feedback.js         # Mensajes de éxito/error
    │   └── format.js           # Nombres, altura, peso, IDs
    ├── auth/
    │   ├── auth-page.js        # Entrada de index.html
    │   ├── auth-tabs.js        # Pestañas login/registro
    │   ├── auth-api.js         # POST register/login
    │   ├── auth-validation.js  # Validación visual por campo
    │   ├── login-form.js       # Formulario de inicio de sesión
    │   ├── register-form.js    # Formulario de registro
    │   └── session-card.js     # Tarjeta de partida guardada
    ├── dashboard/
    │   ├── dashboard-page.js   # Entrada de dashboard.html (coordina)
    │   ├── dashboard-guard.js  # Redirige al login sin sesión
    │   ├── dashboard-state.js  # Estado de la caja y selección
    │   ├── pokemon-api.js      # GET listado y buscador
    │   ├── pokemon-normalizer.js # Adapta la respuesta del backend
    │   ├── pokemon-card.js     # Una tarjeta/sprite
    │   ├── pokemon-grid.js     # Render de la caja
    │   ├── pokemon-detail.js   # Panel PkMn DATA
    │   ├── box-pagination.js   # Cajas de 30 (1–30, 31–60…)
    │   ├── search.js           # Buscador en tiempo real (debounce)
    │   └── logout.js           # Botón CLOSE BOX
    ├── gba/gba-controls.js     # Cruceta, botones A/B y flechas
    └── audio/
        ├── music-engine.js     # Música sintetizada en bucle (volumen 0.15)
        └── music-toggle.js     # Botón ON/OFF y preferencia de sesión
```

Los archivos placeholder `app.js` y `styles.css` de la rama quedan reemplazados
por esta estructura: se pueden borrar del repo.

## Contrato que consume

| Ruta | Uso en el frontend |
| --- | --- |
| `POST /api/auth/register` | Registro con `first_name`, `last_name`, `email`, `password`, `confirm_password` |
| `POST /api/auth/login` | Login; guarda `token` y `user` en `localStorage` |
| `GET /api/pokemon?limit=30&offset=0` | Caja inicial y paginación de 30 en 30 |
| `GET /api/pokemon/search?q=pikachu` | Buscador en tiempo real y detalle al seleccionar |

El normalizador acepta `types`/`abilities` como lista de textos
(`["grass"]`) o como objetos de PokéAPI (`[{ "type": { "name": "grass" } }]`), y
`stats` como `[{ "name": "hp", "value": 45 }]` o en formato PokéAPI
(`[{ "base_stat": 45, "stat": { "name": "hp" } }]`).

## Diseño

Marco de Game Boy Advance morada recreado con CSS (cruceta y botones A/B
funcionales en el dashboard) y pantalla estilo Pokédex/caja PC de
FireRed/LeafGreen: panel `PkMn DATA` a la izquierda, caja de sprites a la
derecha, pestañas `PARTY POKéMON` / `CLOSE BOX` y rangos por caja.
Los sprites vienen de la respuesta del backend/PokéAPI.

## Música de fondo

Melodía original de pueblo tranquilo estilo GBA, sintetizada con WebAudio en
`js/audio/music-engine.js`, en bucle y con volumen maestro **0.15**. No usa
archivos MP3 externos. Por las reglas de autoplay del navegador arranca en la
primera interacción (clic o tecla); el botón `♪ MÚSICA ON/OFF` de la esquina
de la consola la apaga o enciende y la preferencia se mantiene al pasar del
login al dashboard.
