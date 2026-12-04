# Conexión de las vistas con el backend real: plan y progreso

Última actualización: 29 de noviembre de 2026.

Las vistas se conectan con **nukyro-backend 1.0.0**, el repositorio de un compañero que solo se lee
y no se modifica. Lo que hace falta del backend está en dos archivos:

- `docs/backend/openapi.json`, copia de `contrato/openapi.json`.
- `contrato/INTEGRACION-FRONTEND.md`, en el repositorio del backend.

El funcionamiento del BFF está en [`bff-contract.md`](bff-contract.md). El estado de cada vista está
en `docs/figma/views-inventory.md` y `docs/figma/components-inventory.md`.

## Forma de trabajo acordada

- Una rama por fase, creada desde `dev` actualizado.
- Un commit por vista, con escritorio y móvil juntos.
- Pruebas unitarias (Vitest) y e2e (Playwright, escritorio y móvil) al estilo de Hindama-Front.
- En las pruebas, nunca contraseñas literales: se usa `"a".repeat(10)`.
- Al terminar cada fase: PR a `dev` y fusión cuando pasan lint, typecheck, Vitest, e2e y build.
- Commits, ramas y código en inglés, con Conventional Commits. Sin coautoría de Claude.
- Los inventarios se actualizan con cada vista.

## Decisiones tomadas

| Tema | Decisión |
| --- | --- |
| Identidad | El backend no recibe contraseñas: valida el `id_token` del proveedor (Cognito en producción). En local se usa el emisor simulado, que **no comprueba la contraseña**. El proveedor vive en un solo módulo (`src/lib/server/identity-provider.ts`). |
| Sin cuenta | "Continuar sin cuenta" lleva a Instrucciones. Ahí se aceptan las tres casillas y el backend crea al participante con su cookie, que el BFF guarda en una cookie httpOnly propia. |
| Registro | Se agregó el campo "Apodo". La casilla del aviso pasó a Instrucciones. |
| Tres casillas | En Instrucciones, para todos: 18 años o más, Aviso y Términos. Solo aparecen si el participante o la cuenta aún no los ha aceptado. |
| Texto libre | Se quitó la reflexión del Recorrido. La Transferencia usa alternativas en lugar de texto libre. |
| Vistas sin Figma | La comprensión causal reutiliza el diseño del Postest (`/causal`). Los nodos de información y de evento usan `CaseStepView`. La encuesta es una ventana desde el Resumen. "Mis datos" (`/my-data`) usa los componentes de las otras vistas. |
| Nukyo | Su estado se calcula con lo que responde la API, en `src/lib/nukyo-state.ts`. |
| Sesión actual | Es la más reciente de `GET /sessions`. "Comenzar nueva sesión" crea otra, porque el backend no permite descartar la anterior. |
| Recorrido | El backend oculta las decisiones y la retroalimentación hasta enviar las evaluaciones finales (`/summary` responde 409). Antes de eso se muestran los eventos y el desenlace; después, cada decisión con su retroalimentación. |
| Vistas previas `?state=` | Se mantienen, solo con `NUKYRO_PREVIEW_ENABLED=true`. |

## Hecho

| Fase | PR | Vistas |
| --- | --- | --- |
| 1 · BFF + Acceso | #15 | Login y Registro (escritorio y móvil) |
| 2 · Bienvenida + Instrucciones | #16 | Bienvenida (6 estados), Instrucciones, detalle del aviso y ventana de nueva sesión |
| 3 · Pretest + Introducción | #17 | Pretest (6 estados) e Introducción al caso |
| 4 · Simulador | #18 | Simulador, información de apoyo, contexto, confirmación, pasos de información y de evento, Desenlace y Recorrido |
| 5 · Evaluaciones finales | #19 | Postest, Transferencia (con sus dos ventanas) y Comprensión causal (vista nueva) |
| 6 · Resumen y encuesta | #20 | Resumen (3 estados) con los resultados reales y ventana de la encuesta de utilidad (nueva, sin Figma) |
| Reanudar en la evaluación pendiente | pendiente | "Reanudar" y las redirecciones con el desenlace alcanzado llevan a la evaluación final que falta (o al resumen) |
| Mis datos | pendiente | Vista nueva `/my-data`: descarga, oposición al uso estadístico y borrado (sin cuenta); con cuenta, solo la oposición |
| Prueba contra el backend en Docker | #23 | `npm run e2e:backend` ([`e2e-backend.md`](e2e-backend.md)): recorrido `OUT_SOLID` sin cuenta, igual que `scripts/recorrido.py`, y el registro con cuenta. Corrigió las casillas de Instrucciones mientras carga la página |

En todas: guardado y retomado del avance, redirecciones a la etapa pendiente, página de carga y de
error (`src/app/error.tsx`) y backend simulado (`MOCK_BACKEND=true`) con las mismas reglas que el
real.

## Pendiente

### Después de la Fase 6

Con la Fase 6 todas las vistas del diseño leen el backend. Qué quedó de ella:

- El resumen (`src/app/summary/page.tsx`) arma su contenido en el servidor con `summaryContentOf`
  (`src/features/summary/content.ts`): con `GET /summary` muestra los resultados, y con `409` el
  estado de cada evaluación final (`finalEvaluationStatuses`) y un enlace a la primera pendiente.
- La encuesta usa `GET` y `POST /survey` (`src/lib/server/survey.ts`, Server Actions en
  `src/features/summary/actions.ts`). Omitirla no llega al backend: se guarda la cookie httpOnly
  `nukyro_survey_skipped` con el id de la sesión.
- El backend simulado ya responde `GET` y `POST /survey` con las reglas del real
  (`src/lib/server/mock-survey.ts`).

Lo que sigue:

- **F1 · Cognito (hecho):** registro con código por correo (`/register/confirm`), inicio de sesión con
  `USER_PASSWORD_AUTH`, recuperación de contraseña (`/forgot-password`) y renovación del token en
  `src/proxy.ts`. Ver `bff-contract.md`.
- **F2 · Referencias y causal/riesgo (hecho):** "Tu recorrido" muestra en cada decisión la
  retroalimentación con su alcance (la decisión o la opción elegida) y las referencias con categoría,
  fuente, sección, versión, vigencia y enlace. Las leyes llevan «Aplica solo en …» (RF-048) y ningún
  código ético se marca como ley. Las consecuencias se etiquetan como «Consecuencia causal» o «Riesgo»
  (RF-041) en el resumen y en el recorrido. La lógica está en `src/lib/consequences.ts` y la vista en
  `src/components/case/DecisionInsights.tsx`.
- **Plan para terminar el frontend:** F3 revisar
  antes de enviar y aviso sin respaldo ficticio (RIU-10, RF-060), F4a panel de escenarios (RF-081 a RF-084),
  F4b panel ARCO (RF-085) y F5 calidad (CI, axe, CSP).

## Cómo retomar

```powershell
git checkout dev
git pull
git checkout -b <rama-de-la-tarea>
npm install
npm test
npm run e2e
```

En `.env` deja `MOCK_BACKEND=true` para trabajar sin el backend. Para probar contra el backend real,
`npm run e2e:backend` (ver [`e2e-backend.md`](e2e-backend.md)).
