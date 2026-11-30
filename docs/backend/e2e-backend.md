# Prueba de punta a punta contra el backend en Docker

`npm run e2e:backend` corre `e2e-backend/` con `playwright.backend.config.ts`, contra **nukyro-backend
1.0.0** levantado con Docker. No forma parte de `npm run e2e`, que usa el backend simulado.

## Qué comprueba

1. **Sin cuenta, el recorrido de referencia** (`scripts/recorrido.py` del backend). Se aceptan las
   tres casillas y se hace el pretest. Luego se toman las ocho decisiones de DEMO-BECAS que llevan a
   `OUT_SOLID`, con sus razones, y se envían el postest, la transferencia y la comprensión causal.
   Las elecciones y respuestas salen de `tests/recorridos.py` y `tests/evaluaciones.py` del backend.
   Están copiadas con sus textos en `e2e-backend/out-solid.json`, porque la interfaz no muestra las
   claves.
   - El resumen debe coincidir con `demo/recorridos-esperados.md`:

     | Dato | Valor esperado |
     | --- | --- |
     | Pretest | 33.33 / 100 |
     | Postest | 100 / 100 |
     | Cambio | +66.67 puntos porcentuales |
     | Transferencia | 4 de 5 |
     | Comprensión causal | 1 de 1 (solo `cau3` aplica) |
     | Decisiones | 8 |
     | Justificaciones | 4 de 4 (solo cuentan las 4 decisiones evaluadas para H05) |
     | Consecuencia | `tr_solid`, el desenlace, causada por D1 a D6 |

   - Después se envía la encuesta, que no vuelve a ofrecerse. Se descargan los datos (una sesión,
     desenlace `OUT_SOLID`, encuesta respondida) y se borran. Tras borrarlos, el resumen pide iniciar
     sesión.
2. **Con cuenta.** Se registra con el emisor simulado, se aceptan las tres casillas y se llega al
   pretest. "Mis datos" solo ofrece la oposición, y `GET /api/my-data` responde 403.

Corre en escritorio y en móvil, una prueba a la vez.

**Ojo:** el recorrido `OUT_SOLID` **no** es "las primeras opciones". En `demo/scenario-becas.json`
la primera alternativa de D1 es `o1_5a9a`, que pertenece al recorrido `OUT_MIXED`. Por eso la prueba
sigue las claves exactas del backend.

## Cómo correrla

1. **Backend.** En su repositorio, `scripts/gen-env .env`, y luego:

   ```bash
   NUKYRO_ORIGIN=http://localhost:3000 docker compose -f compose.yaml -f compose.test.yaml up -d --build --wait proxy
   ```

   - En Windows, si el contenedor `db` termina con `01-roles.sh: cannot execute: required file not
     found`, los scripts del backend se descargaron con fin de línea CRLF (`core.autocrlf=true`).
     Usa un clon con `git clone --config core.autocrlf=false <repo> <carpeta>` y levanta Docker
     desde ahí.
   - `scripts/gen-env` necesita `python3`. Sin él, escribe las claves vacías.
2. **Datos del entorno.** Copia la CA de Caddy y busca el puerto del emisor:

   ```bash
   docker compose -f compose.yaml -f compose.test.yaml cp proxy:/data/caddy/pki/authorities/local/root.crt <ruta>/caddy-root.crt
   docker compose -f compose.yaml -f compose.test.yaml port issuer 8080
   ```

3. **Prueba.** En el frontend, con el puerto 3000 libre (no se reutiliza un `npm run dev` abierto,
   que podría ser el simulado):

   ```powershell
   $env:E2E_BACKEND_CA = "<ruta>/caddy-root.crt"
   $env:E2E_ISSUER_URL = "http://127.0.0.1:<puerto del emisor>"
   npm run e2e:backend
   ```

   - `E2E_BACKEND_URL` es opcional; por omisión es `https://localhost:8443`.
   - Para usar un Chrome ya instalado, agrega `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.
4. **Al terminar.** `docker compose -f compose.yaml -f compose.test.yaml down -v` en el backend.

## Resultados

La última corrida completa (Vitest, e2e con el backend simulado y esta prueba contra Docker, con el
detalle de cada prueba) está en [`../testing/resultados-pruebas.md`](../testing/resultados-pruebas.md).

## Lo que encontró

- No hubo diferencias entre lo que muestra el frontend y lo que calcula el backend.
- Había un error del frontend en Instrucciones. Mientras la página se terminaba de cargar después de
  navegar, se mostraba una versión de espera con casillas activas. Al llegar la versión real, las
  casillas marcadas se perdían y "Continuar al pretest" decía "Marca las tres casillas". Ahora la
  versión de espera tiene las casillas y el botón deshabilitados (`loading` en `InstructionsView`).
  Esto también quitó la intermitencia de `e2e/instructions.spec.ts`.
