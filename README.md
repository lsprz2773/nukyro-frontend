# Nukyro · Frontend

Interfaz de **Nukyro**, un simulador educativo para practicar la toma de decisiones éticas en el
desarrollo de software. Acompaña a la persona participante en todo el recorrido: instrucciones,
pretest, caso interactivo, desenlace, evaluaciones finales y resumen. La acompaña Nukyo, la mascota
animada.

En producción: https://nukyro.asolo.tech. El backend vive en
[`nukyro-backend`](https://github.com/The-Tito/nukyro-backend).

## Stack

| Pieza | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Server Components y Server Actions) y React 19 |
| Estilos | Tailwind CSS 4, con tokens y componentes base tomados de Figma |
| Lenguaje | TypeScript estricto, con tipos de la API generados del OpenAPI del backend |
| Identidad | Amazon Cognito, llamado desde el servidor de Next |
| Pruebas | Vitest y Testing Library (unitarias y de componentes), Playwright (e2e en escritorio y móvil) |

## Arquitectura: BFF

```
Navegador ──► Next.js (BFF) ──► nukyro-backend /api/v1
                  │
                  └──► Amazon Cognito (registro, inicio de sesión, renovación)
```

- **El navegador solo habla con Next.** Next llama al backend desde el servidor (`src/lib/server/`) y
  guarda las credenciales en cookies httpOnly. El JavaScript del navegador nunca las ve.
- **El cliente no decide nada.** Consecuencias, puntajes y desenlaces vienen de la API. La interfaz solo
  los muestra.
- **Sin cuenta o con cuenta.** Se puede participar de forma anónima o con una cuenta de Cognito, con
  confirmación por correo, recuperación de contraseña y renovación automática del token en
  `src/proxy.ts`.
- Las reglas del backend que cumple el BFF (anti-CSRF, errores, cookies) están en
  [`docs/backend/bff-contract.md`](docs/backend/bff-contract.md).

## Recorrido

| Ruta | Vista |
|---|---|
| `/` | Bienvenida y reanudación del avance |
| `/login`, `/register`, `/register/confirm`, `/forgot-password` | Acceso con cuenta |
| `/instructions` | Instrucciones y aceptación del Aviso de Privacidad, los Términos y la mayoría de edad |
| `/pretest` | Evaluación inicial |
| `/case`, `/case/simulator` | Introducción y simulador del caso: decisiones con razones, sin texto libre |
| `/case/outcome`, `/case/journey` | Desenlace y recorrido, con retroalimentación, referencias y consecuencias causales o de riesgo |
| `/posttest`, `/transfer`, `/causal` | Evaluaciones finales |
| `/summary` | Resultados antes y después, y encuesta de utilidad voluntaria |
| `/my-data` | Descarga, oposición al uso estadístico y borrado de los datos |

Cada vista tiene versión de escritorio y móvil, construida desde el diseño en Figma (ver
[`docs/figma/`](docs/figma/)).

## Inicio rápido

Requisitos: Node.js 22.

```bash
npm ci
cp .env.example .env        # MOCK_BACKEND=true: funciona sin el backend
npm run dev                 # http://localhost:3000
```

Con `MOCK_BACKEND=true`, `src/lib/server/mock-backend.ts` responde las mismas rutas que el backend real,
con sus códigos de estado y de error. Para usar el backend real, apunta `BACKEND_URL` a él y pon
`MOCK_BACKEND=false`. Cada variable está explicada en [`.env.example`](.env.example).

### Herramientas de desarrollo

- Con `NUKYRO_PREVIEW_ENABLED=true`:
  - [`/design-system`](http://localhost:3000/design-system) muestra los tokens y los componentes base;
  - cada vista con varios estados abre uno con `?state=<nombre>`, marcado como «Ejemplo ilustrativo».
- Con `NUKYO_PLAYGROUND_ENABLED=true`, [`/playground`](http://localhost:3000/playground) prueba las
  animaciones de Nukyo ([`src/lib/nukyo/`](src/lib/nukyo/README.md)).

Las dos deben estar en `false` en producción.

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos de las rutas (`next typegen`) y `tsc --noEmit` |
| `npm test` | Pruebas unitarias y de componentes (Vitest) |
| `npm run e2e` | Pruebas e2e con Playwright, en escritorio (1440 px) y móvil (390 px), con el backend simulado |
| `npm run e2e:backend` | Recorrido completo contra el backend real en Docker ([`docs/backend/e2e-backend.md`](docs/backend/e2e-backend.md)) |
| `npm run api:types` | Regenera `src/lib/server/api-schema.ts` desde `docs/backend/openapi.json` |

Si el backend cambia su contrato, copia su `contrato/openapi.json` a `docs/backend/openapi.json` y
corre `npm run api:types`. Las diferencias aparecen como errores de tipos.

## Estructura

```
src/app/          rutas (App Router), Route Handlers del BFF en src/app/api/
src/features/     una carpeta por etapa del recorrido: vista, contenido, Server Actions y pruebas
src/components/   componentes compartidos (UI base, layout, mascota, caso)
src/lib/          reglas de acceso, rutas, cookies de sesión y utilidades
src/lib/server/   cliente del backend, Cognito, sesión y backend simulado (solo servidor)
src/proxy.ts      revisión optimista de la sesión y renovación del token
e2e/              pruebas Playwright con el backend simulado
e2e-backend/      prueba del recorrido contra el backend real
docs/             contrato del BFF, progreso de la conexión, inventarios de Figma y resultados de pruebas
```

## Despliegue

No se despliega por separado. El servidor de producción, operado desde el repo del backend, revisa la
rama `dev` cada 2 minutos y reconstruye la interfaz cuando cambia
([`deploy/GUIA-PRODUCCION.md`](https://github.com/The-Tito/nukyro-backend/blob/main/deploy/GUIA-PRODUCCION.md)).
En producción corre con `MOCK_BACKEND=false` e `IDENTITY_PROVIDER=cognito`.

## Cómo se trabaja

- **Ramas:** `dev` es la rama de integración y la que se despliega. Cada cambio sale de `dev` en una
  rama `feat/*`, `fix/*`, `docs/*` o `chore/*` y vuelve por PR, con lint, typecheck, pruebas, e2e y
  build en verde.
- **Commits:** Conventional Commits en inglés, por ejemplo
  `feat(summary): show references, feedback scope and causal or risk consequences`.
- **Código y textos:** rutas e identificadores en inglés; textos de la interfaz en español.
- El avance está en [`docs/backend/progreso-conexion.md`](docs/backend/progreso-conexion.md).

Proyecto académico de la materia de Ética. Este repositorio no declara una licencia de uso.
