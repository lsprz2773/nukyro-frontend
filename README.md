<div align="center">

# Nukyro · Interfaz web

**Simulador educativo para practicar la toma de decisiones éticas en el desarrollo de software**

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-estricto-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA-4737FF)](docs/testing/plan-pruebas-demo.md)

[Sitio en producción](https://nukyro.asolo.tech) ·
[Backend](https://github.com/The-Tito/nukyro-backend) ·
[Plan de pruebas](docs/testing/plan-pruebas-demo.md)

<img src="docs/screenshots/escritorio-01-bienvenida.png" alt="Pantalla de bienvenida de Nukyro en escritorio" width="860">

</div>

## Contenido

1. [Descripción](#descripción)
2. [Capturas de pantalla](#capturas-de-pantalla)
3. [Características](#características)
4. [Accesibilidad](#accesibilidad)
5. [Arquitectura](#arquitectura)
6. [Tecnologías](#tecnologías)
7. [Recorrido y rutas](#recorrido-y-rutas)
8. [Instalación y ejecución](#instalación-y-ejecución)
9. [Scripts](#scripts)
10. [Pruebas](#pruebas)
11. [Estructura del proyecto](#estructura-del-proyecto)
12. [Despliegue](#despliegue)
13. [Convenciones de trabajo](#convenciones-de-trabajo)
14. [Créditos y licencia](#créditos-y-licencia)

## Descripción

**Nukyro** es un simulador educativo en el que la persona participante enfrenta un caso realista del
desarrollo de software, toma decisiones, las justifica eligiendo razones de una lista y observa las
consecuencias que el escenario define. Antes y después del caso responde evaluaciones que miden lo que
aprendió. La acompaña **Nukyo**, la mascota animada del proyecto.

Este repositorio contiene la interfaz web. Las reglas del dominio, los puntajes y los desenlaces viven
en el [backend](https://github.com/The-Tito/nukyro-backend): la interfaz solo los muestra.

## Capturas de pantalla

Capturas tomadas con el escenario de demostración real (caso de becas), contra el backend en Docker.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/escritorio-02-instrucciones.png" alt="Instrucciones y aceptación del Aviso de Privacidad, los Términos y la mayoría de edad"><br><sub><b>Instrucciones.</b> Aceptación del Aviso de Privacidad, los Términos y la mayoría de edad.</sub></td>
    <td width="50%"><img src="docs/screenshots/escritorio-03-pretest.png" alt="Pregunta del pretest con una respuesta seleccionada"><br><sub><b>Pretest.</b> Evaluación inicial, con revisión antes de enviar.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/escritorio-04-caso.png" alt="Introducción del caso de becas"><br><sub><b>El caso.</b> Contexto, rol y objetivo antes de empezar.</sub></td>
    <td><img src="docs/screenshots/escritorio-05-decision.png" alt="Simulador con una opción elegida y sus razones marcadas"><br><sub><b>Decisión.</b> Se elige una opción y se justifica con razones de una lista, sin texto libre.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/escritorio-07-desenlace.png" alt="Desenlace del caso"><br><sub><b>Desenlace.</b> Resultado que calcula el servidor a partir de las decisiones.</sub></td>
    <td><img src="docs/screenshots/escritorio-08-recorrido.png" alt="Recorrido de decisiones con retroalimentación y referencias"><br><sub><b>Recorrido.</b> Retroalimentación, referencias y consecuencias causales o de riesgo.</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/escritorio-09-resumen.png" alt="Resumen con los resultados antes y después"><br><sub><b>Resumen.</b> Resultados antes y después, y encuesta de utilidad voluntaria.</sub></td>
    <td><img src="docs/screenshots/escritorio-10-mis-datos.png" alt="Vista Mis datos con descarga, oposición y borrado"><br><sub><b>Mis datos.</b> Descarga, oposición al uso estadístico y borrado.</sub></td>
  </tr>
</table>

**Versión móvil.** Cada vista tiene un diseño propio para pantallas pequeñas.

<p align="center">
  <img src="docs/screenshots/movil-01-bienvenida.png" alt="Bienvenida en móvil" width="200">
  <img src="docs/screenshots/movil-05-decision.png" alt="Decisión en móvil" width="200">
  <img src="docs/screenshots/movil-07-desenlace.png" alt="Desenlace en móvil" width="200">
  <img src="docs/screenshots/movil-09-resumen.png" alt="Resumen en móvil" width="200">
</p>

## Características

- **Recorrido completo:** instrucciones, pretest, caso interactivo, desenlace, evaluaciones finales y
  resumen, con reanudación del avance.
- **Decisiones justificadas sin texto libre:** cada decisión se acompaña de razones elegidas de una lista.
- **Consecuencias calculadas por el servidor:** la interfaz no decide puntajes ni desenlaces.
- **Referencias con su alcance:** cada código o norma se presenta con su categoría, y las leyes,
  limitadas a su jurisdicción.
- **Participación con o sin cuenta:** de forma anónima o con cuenta de Amazon Cognito (registro con
  confirmación por correo, recuperación de contraseña y renovación automática de la sesión).
- **Privacidad por diseño:** las credenciales viven en cookies httpOnly y la persona puede descargar,
  oponerse al uso estadístico o borrar sus datos.
- **Diseño fiel a Figma** en escritorio (1440 px) y móvil (390 px).

## Accesibilidad

La interfaz cumple **WCAG 2.2 nivel AA**. La última auditoría (diciembre de 2026) revisó 26 vistas y
estados en escritorio y móvil, y el sitio en producción:

| Comprobación | Resultado |
|---|---|
| axe-core con las reglas A y AA de WCAG 2.0, 2.1 y 2.2 | 0 violaciones |
| Reflow a 320 px y texto al 200 % | Sin desplazamiento horizontal |
| Espaciado del texto (1.4.12) | Sin texto recortado |
| Contraste del texto sobre degradados, medido aparte | Mínimo 4.88:1 en texto normal |
| Navegación con teclado y foco visible | Enlace «Saltar al contenido», foco atrapado en ventanas |
| Movimiento | Preferencia para reducir o quitar las animaciones; respeta la del sistema |
| Contenido sonoro | No hay audio ni video: nada depende del sonido |

El plan completo, con los resultados y el protocolo de pruebas con personas sordas, está en
[`docs/testing/plan-pruebas-demo.md`](docs/testing/plan-pruebas-demo.md). Para repetir la auditoría:

```bash
npm i --no-save axe-core
npx playwright test -c playwright.a11y.config.ts   # hallazgos en a11y/results/
```

## Arquitectura

La interfaz sigue el patrón **BFF (Backend for Frontend)**:

```mermaid
flowchart LR
    B[Navegador] -->|solo habla con Next| N[Next.js · BFF]
    N -->|/api/v1| A[nukyro-backend · FastAPI]
    N -->|registro, inicio de sesión, renovación| C[Amazon Cognito]
    A --> D[(PostgreSQL)]
```

- **El navegador solo habla con Next.** Next llama al backend desde el servidor (`src/lib/server/`) y
  guarda las credenciales en cookies httpOnly. El JavaScript del navegador nunca las ve.
- **El cliente no decide nada.** Consecuencias, puntajes y desenlaces vienen de la API.
- **Sin cuenta o con cuenta.** La renovación del token ocurre en `src/proxy.ts`.
- Las reglas del backend que cumple el BFF (anti-CSRF, errores y cookies) están en
  [`docs/backend/bff-contract.md`](docs/backend/bff-contract.md).

## Tecnologías

| Pieza | Tecnología |
|---|---|
| Framework | Next.js 16 (App Router, Server Components y Server Actions) y React 19 |
| Estilos | Tailwind CSS 4, con tokens y componentes base tomados de Figma |
| Lenguaje | TypeScript estricto, con tipos de la API generados del OpenAPI del backend |
| Identidad | Amazon Cognito, llamado desde el servidor de Next |
| Pruebas | Vitest y Testing Library; Playwright en escritorio y móvil; axe-core |

## Recorrido y rutas

| Ruta | Vista |
|---|---|
| `/` | Bienvenida y reanudación del avance |
| `/login`, `/register`, `/register/confirm`, `/forgot-password` | Acceso con cuenta |
| `/instructions` | Instrucciones y aceptación del Aviso de Privacidad, los Términos y la mayoría de edad |
| `/pretest` | Evaluación inicial |
| `/case`, `/case/simulator` | Introducción y simulador del caso |
| `/case/outcome`, `/case/journey` | Desenlace y recorrido, con retroalimentación y referencias |
| `/posttest`, `/transfer`, `/causal` | Evaluaciones finales |
| `/summary` | Resultados antes y después, y encuesta de utilidad voluntaria |
| `/my-data` | Descarga, oposición al uso estadístico y borrado de los datos |

## Instalación y ejecución

**Requisitos:** Node.js 22.

```bash
npm ci
cp .env.example .env        # MOCK_BACKEND=true: funciona sin el backend
npm run dev                 # http://localhost:3000
```

Con `MOCK_BACKEND=true`, `src/lib/server/mock-backend.ts` responde las mismas rutas que el backend real,
con sus códigos de estado y de error. Para usar el backend real, apunta `BACKEND_URL` a él y pon
`MOCK_BACKEND=false`. Cada variable está explicada en [`.env.example`](.env.example).

**Herramientas de desarrollo** (deben estar en `false` en producción):

| Variable | Qué habilita |
|---|---|
| `NUKYRO_PREVIEW_ENABLED=true` | [`/design-system`](http://localhost:3000/design-system) con los tokens y componentes base, y `?state=<nombre>` para abrir cada estado de una vista |
| `NUKYO_PLAYGROUND_ENABLED=true` | [`/playground`](http://localhost:3000/playground) para probar las animaciones de Nukyo ([`src/lib/nukyo/`](src/lib/nukyo/README.md)) |

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` / `npm start` | Compilación y servidor de producción |
| `npm run lint` | ESLint |
| `npm run typecheck` | Tipos de las rutas (`next typegen`) y `tsc --noEmit` |
| `npm test` | Pruebas unitarias y de componentes (Vitest) |
| `npm run e2e` | Pruebas e2e con Playwright en escritorio y móvil, con el backend simulado |
| `npm run e2e:backend` | Recorrido completo contra el backend real en Docker ([guía](docs/backend/e2e-backend.md)) |
| `npm run api:types` | Regenera `src/lib/server/api-schema.ts` desde `docs/backend/openapi.json` |

Si el backend cambia su contrato, copia su `contrato/openapi.json` a `docs/backend/openapi.json` y
corre `npm run api:types`. Las diferencias aparecen como errores de tipos.

## Pruebas

| Suite | Alcance | Último resultado |
|---|---|---|
| Vitest | Componentes, vistas, Server Actions y reglas de acceso | 344 de 344 |
| Playwright (`e2e/`) | Cada vista y estado, en escritorio y móvil, con el backend simulado | 116 pasan, 2 intermitentes conocidas |
| Playwright (`e2e-backend/`) | El recorrido de referencia contra el backend real | Coincide con lo que calcula el backend |
| Auditoría WCAG (`a11y/`) | 26 vistas y estados, en escritorio y móvil | 0 violaciones AA |

El detalle está en [`docs/testing/`](docs/testing/).

## Estructura del proyecto

```
src/app/          rutas (App Router) y Route Handlers del BFF en src/app/api/
src/features/     una carpeta por etapa del recorrido: vista, contenido, Server Actions y pruebas
src/components/   componentes compartidos (UI base, layout, mascota, caso)
src/lib/          reglas de acceso, rutas, cookies de sesión y utilidades
src/lib/server/   cliente del backend, Cognito, sesión y backend simulado (solo servidor)
src/proxy.ts      revisión optimista de la sesión y renovación del token
e2e/              pruebas Playwright con el backend simulado
e2e-backend/      prueba del recorrido contra el backend real
a11y/             auditoría WCAG 2.2 AA
docs/             contrato del BFF, inventarios de Figma, pruebas y capturas
```

## Despliegue

La interfaz no se despliega por separado. El servidor de producción, operado desde el repositorio del
backend, revisa la rama `dev` cada 2 minutos y reconstruye la interfaz cuando cambia
([guía de producción](https://github.com/The-Tito/nukyro-backend/blob/main/deploy/GUIA-PRODUCCION.md)).
En producción corre con `MOCK_BACKEND=false` e `IDENTITY_PROVIDER=cognito`.

## Convenciones de trabajo

- **Ramas:** `dev` es la rama de integración y la que se despliega. Cada cambio sale de `dev` en una
  rama `feat/*`, `fix/*`, `docs/*` o `chore/*` y vuelve por PR, con lint, typecheck, pruebas, e2e y
  build en verde.
- **Commits:** Conventional Commits en inglés, por ejemplo
  `feat(summary): show references, feedback scope and causal or risk consequences`.
- **Código y textos:** rutas e identificadores en inglés; textos de la interfaz en español.
- El avance de la integración está en [`docs/backend/progreso-conexion.md`](docs/backend/progreso-conexion.md).

## Créditos y licencia

Proyecto académico de la asignatura de Ética. Este repositorio no declara una licencia de uso.
