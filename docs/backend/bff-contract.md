# Contrato del BFF con el backend

El navegador solo habla con Next. Next (el BFF) habla con **nukyro-backend 1.0.0** en `BACKEND_URL`
y guarda las credenciales en cookies httpOnly, así que el JavaScript del navegador nunca las ve.

- Contrato del backend: [`openapi.json`](openapi.json), copia de `contrato/openapi.json` del repositorio
  del backend. Los tipos se generan con `npm run api:types` en `src/lib/server/api-schema.ts`, y
  `src/lib/server/contracts.ts` los nombra y agrega lo que el OpenAPI deja sin tipo (`GET /entry`).
- Si el backend cambia, se copia el `openapi.json` nuevo y se vuelve a correr `npm run api:types`:
  los cambios aparecen como errores de tipos.
- Mientras `MOCK_BACKEND=true`, `src/lib/server/mock-backend.ts` responde las mismas rutas, con los
  mismos códigos de estado y de error, con datos de ejemplo.

## Reglas del backend que cumple el BFF

- Todas las rutas van bajo `/api/v1`. Las respuestas traen `Cache-Control: no-store` y el BFF llama
  con `cache: "no-store"` y `redirect: "error"`.
- **Anti-CSRF.** Toda petición que no sea `GET` lleva `Origin: <NUKYRO_ORIGIN>` y
  `X-Nukyro-Request: 1`. Sin ellas el backend responde `403 forbidden`. `NUKYRO_ORIGIN` del frontend
  debe ser el mismo con el que se levantó el backend.
- Los errores responden `{ "error": { "code": "...", "message": "..." } }`. Se decide con `code`:
  `unauthorized` (401), `forbidden` (403), `account_blocked` (403), `email_not_verified` (403),
  `documents_required` (409), `validation_error` o `http_error` (422), `internal_error` (500).
- No hay texto libre del participante y el cliente no calcula consecuencias: muestra lo que devuelve
  la API.

## Identidad: sin cuenta y con cuenta

La app funciona igual con cuenta y sin cuenta. El BFF guarda cookies httpOnly, `SameSite=Lax`,
`path=/` y `Secure` en producción:

| Cookie | Qué guarda | Duración |
| --- | --- | --- |
| `SESSION_COOKIE_NAME` | El `id_token` de la cuenta | Hasta que vence el token, y nunca más de una hora desde que se emitió (el backend rechaza tokens de más de una hora). Se borra un minuto antes. |
| `<nombre>_participant` | El secreto del participante sin cuenta (la cookie `__Host-nukyro_participant` del backend) | 30 días, renovados cada vez que el backend renueva la suya |
| `<nombre>_refresh` | El refresh token de Cognito | 30 días. `src/proxy.ts` lo usa para renovar el `id_token` |
| `<nombre>_pending` | El correo que espera su código de registro o de recuperación, para no ponerlo en la URL | 30 minutos |

### Sin cuenta

1. "Continuar sin cuenta" lleva a Instrucciones. Todavía no se crea nada.
2. En Instrucciones se marcan las tres casillas (18 años o más, Aviso de privacidad y Términos) y el
   BFF llama a `POST /participants` con las versiones de `GET /entry`.
3. El backend responde con su cookie `__Host-nukyro_participant`. El BFF lee el `Set-Cookie`, guarda el
   secreto en su propia cookie y lo reenvía como `Cookie` en cada llamada. Si el backend la renueva o
   la borra, el BFF hace lo mismo.

### Con cuenta

El backend no recibe correo ni contraseña: recibe el `id_token` del proveedor de identidad en
`Authorization: Bearer`. `src/lib/server/identity-provider.ts` es el único módulo que conoce al
proveedor (`IDENTITY_PROVIDER`):

| Proveedor | Cuándo | Cómo |
| --- | --- | --- |
| `mock` | Por omisión con `MOCK_BACKEND=true` | Cuentas en memoria con contraseña, para el desarrollo y las pruebas. |
| `dev-issuer` | Por omisión con el backend real | El emisor simulado del backend (`POST <IDENTITY_ISSUER_URL>/token` con `sub`, `email` y `nickname`). El `sub` sale del correo, así que el mismo correo es siempre la misma cuenta. **No comprueba contraseñas**: es solo para desarrollo local. |
| `cognito` | Producción | Amazon Cognito (`src/lib/server/cognito.ts`), con la API JSON de Cognito y `fetch`, sin SDK. Necesita `COGNITO_REGION` y `COGNITO_CLIENT_ID`. |

Después de obtener el token:

1. `POST /account/login` con el token y, si la hay, la cookie del participante. El backend crea la
   cuenta (o la sincroniza), vincula el progreso de ese navegador (`linked: true`) y borra la cookie
   anónima; el BFF borra la suya.
2. El BFF guarda el token en su cookie y, con Cognito, también el refresh token. Cuando el `id_token`
   vence (una hora, D-35), `src/proxy.ts` pide otro a Cognito antes de mostrar la página. Si Cognito
   rechaza el refresh token, lo borra y las páginas del recorrido mandan al login. El emisor simulado y
   el `mock` no tienen renovación.
3. Si `has_participant` es `false`, la cuenta acepta las tres casillas en Instrucciones
   (`POST /participants` con el token). Hasta entonces, `GET /sessions` responde `401`.
4. "Cerrar sesión" solo borra las cookies: el backend no guarda sesiones de cuenta.

### Registro, confirmación y recuperación con Cognito

| Paso | Vista | Cognito |
| --- | --- | --- |
| Registro | `/register` | `SignUp` con `email` y `nickname`. Cognito envía un código; el correo queda en la cookie `pending` y la vista pasa a `/register/confirm` |
| Confirmar cuenta | `/register/confirm` | `ConfirmSignUp`; "Reenviar código" llama a `ResendConfirmationCode`. Al confirmar va a `/login?notice=account-confirmed` |
| Inicio de sesión | `/login` | `InitiateAuth` con `USER_PASSWORD_AUTH`. Si la cuenta no se confirmó, reenvía el código y va a `/register/confirm` |
| Recuperar contraseña | `/forgot-password` | `ForgotPassword` y luego `ConfirmForgotPassword`. Responde igual si el correo no tiene cuenta. Al terminar va a `/login?notice=password-reset` |
| Renovación | `src/proxy.ts` | `InitiateAuth` con `REFRESH_TOKEN_AUTH` |

La contraseña sigue la política del pool: al menos 10 caracteres, con una mayúscula, una minúscula y
un número (`validateNewPassword`). En el `mock`, el código de recuperación siempre es `000000`
(`MOCK_RESET_CODE`).

### Qué ven el navegador y las vistas

`/api/session` y las vistas solo reciben un `SessionSummary` (`src/lib/session-summary.ts`), nunca el
token ni el secreto:

- `{ status: "anonymous" }`: no hay cookies.
- `{ status: "participant", journey }`: sin cuenta.
- `{ status: "user", email, nickname, hasParticipant, journey }`: con cuenta (`GET /account`).
- `{ status: "error" }`: el backend no respondió.

`journey` sale de `GET /sessions`: `not-started` si no hay sesiones, `finished` si la más reciente
está `completed` y `in-progress` en cualquier otro estado (`started`, `in_scenario`,
`outcome_reached`).

Una credencial que el backend rechaza (`401`) se borra en las Server Actions y los Route Handlers. En
un render no se pueden escribir cookies: la sesión se lee como "anonymous" y la siguiente acción la
borra.

## Rutas protegidas

`src/proxy.ts` solo mira las cookies. Pretest, caso, postest, transferencia, resumen y Mis datos
piden una de las dos; sin ninguna, mandan a `/login?next=<ruta>`. Bienvenida, Login, Registro e Instrucciones
son públicas.

## Rutas del backend que usa la app

| Método y ruta | Quién | Uso |
| --- | --- | --- |
| `GET /entry` | Cualquiera | Documentos vigentes con su versión, datos del Aviso y escenarios publicados |
| `POST /participants` | Cookie o token | Las tres aceptaciones; crea al participante |
| `POST /account/login` | Token | Crea o sincroniza la cuenta y vincula el progreso del navegador |
| `GET /account` | Token | Apodo, correo y preferencias, para el menú |
| `GET /sessions` | Cookie o token | Sesiones del participante, de la más antigua a la más reciente; `401` sin participante y `409 documents_required` si la cuenta no ha aceptado los documentos |
| `POST /sessions` | Cookie o token | Inicia una sesión (`scenario_key`, `self_reported_first`) |
| `GET /sessions/{id}` y `POST .../advance`, `.../decisions` | Cookie o token | Simulador |
| `GET/PUT/POST .../assessments/{kind}` | Cookie o token | Pretest, postest, transferencia y comprensión causal |
| `GET .../summary`, `GET/POST .../survey` | Cookie o token | Resumen y encuesta |

Las rutas de sesiones, evaluaciones, resumen y encuesta se conectan por fases (ver
`docs/figma/views-inventory.md`).

### Sesión actual

El backend guarda todas las sesiones y no tiene una "actual". El BFF trabaja con la **más reciente**
(la última de `GET /sessions`, `src/lib/server/journey.ts`):

- "Continuar al pretest" en Instrucciones (Server Action `startJourney`) acepta los documentos si
  hacen falta, retoma la sesión más reciente si sigue en `started` (pretest pendiente) y, si no, la
  crea con `POST /sessions` y el primer escenario publicado. `self_reported_first` es `true` solo si
  el participante no tiene sesiones: el diseño no pregunta por ello.
- "Comenzar nueva sesión" lleva a `/instructions?new=1`, que siempre crea otra. La anterior se
  conserva en el backend (no hay ruta para descartarla), pero ya no se reanuda.
- "Reanudar" de la Bienvenida va a la etapa del último hito de la sesión más reciente. Con el
  desenlace alcanzado (`outcome_reached`) va directo a la primera evaluación final sin enviar, en
  orden postest → transferencia → causal (`404` = no aplica), o al resumen si ya están todas
  (`resumeDestination`). Las páginas del recorrido redirigen al mismo lugar.

### Evaluaciones

`src/features/assessments/actions.ts` sirve a las cuatro evaluaciones: `saveAnswer` guarda cada
respuesta al elegirla (`PUT .../answers/{question_key}`) y `submitAssessment` la envía una vez
(`POST .../submit`). Las páginas leen la evaluación en el servidor (`src/lib/server/assessments.ts`)
para retomar las respuestas guardadas. El backend nunca manda las respuestas correctas y el cliente
no califica. Un `409` significa que todavía no es el turno de esa evaluación (el pretest antes del
caso; postest, transferencia y causal después del desenlace y en ese orden).

### Introducción al caso

"Comenzar caso" sale del nodo `intro` con `POST /sessions/{id}/advance` (Server Action `startCase`).
El backend lo rechaza (`409`) mientras el pretest no esté enviado.

### Simulador, desenlace y recorrido

- `/case/simulator` muestra el nodo actual de `GET /sessions/{id}`. En un nodo `decision`,
  "Confirmar y continuar" llama a `POST .../decisions` con `node_key`, `option_key` y `reason_keys`
  (Server Action `confirmDecision`). Si el nodo trae `reasons`, hay que elegir al menos una; si no
  trae, se manda la lista vacía. Repetir la misma decisión devuelve la confirmada (`replayed`).
- Los nodos `info` y `event` se dejan con `POST .../advance` (Server Action `continueCase`).
- El cliente nunca calcula consecuencias: después de cada acción muestra el nodo al que movió la
  sesión el backend, y con el nodo `outcome` va al desenlace.
- El desenlace es ese nodo `outcome`, con los `events` ocurridos como efectos.
- `GET /summary` responde `409` hasta que se envían las evaluaciones finales. Por eso el recorrido
  muestra antes solo lo ocurrido (eventos y desenlace) y, con la sesión terminada, cada decisión con
  sus razones y su retroalimentación. No hay campo de reflexión libre.

### Resumen y encuesta

- `/summary` lee `GET /summary` en el servidor. Con `409` (evaluaciones finales pendientes) muestra
  si cada una se envió (`GET .../assessments/{kind}`; `404` = no aplica) y lleva a la primera
  pendiente, sin puntajes: el backend no da puntajes parciales.
- La encuesta solo se ofrece si `GET /survey` responde `available: true`. "Enviar" llama a
  `POST /survey` desde la Server Action `answerSurvey`, que vuelve a validar (`usefulness`
  obligatoria, enteros de 1 a 5). Omitirla no se registra en el backend: la Server Action
  `skipSurvey` guarda la cookie httpOnly `nukyro_survey_skipped` con el id de la sesión.

### Páginas que leen el backend

Muestran "Cargando…" mientras leen (`src/components/feedback/PageStatus.tsx`) y, si el backend no
responde, la página de error de `src/app/error.tsx` con "Reintentar".

### Aviso vigente

`GET /api/notice` (Route Handler) devuelve el Aviso y los Términos de `GET /entry`, ya resumidos para
las vistas (`src/lib/server/entry.ts`). Lo piden Login y Registro al abrir el aviso; Instrucciones lo
lee en el servidor.

### Mis datos

`/my-data` ejerce los derechos del participante con sus propias credenciales
(`src/lib/server/my-data.ts`):

| Acción | Ruta del backend | Sin cuenta | Con cuenta |
| --- | --- | --- | --- |
| Descargar | `GET /participants/me/data` | Sí: `GET /api/my-data` (Route Handler) responde el JSON como archivo `nukyro-data.json`; la cookie del backend no llega al navegador | `403`: se solicita al responsable del aviso (se muestra su contacto) |
| Oponerse al uso estadístico | `PUT /participants/me/statistics-opposition` | Sí | Sí, si la cuenta ya aceptó los documentos |
| Borrar | `DELETE /participants/me/data` | Sí, tras confirmar en una ventana. El backend borra su cookie y el BFF la suya; lleva a la Bienvenida con `?notice=data-erased` | `403`: se solicita al responsable del aviso |

La oposición y el borrado no se pueden deshacer; repetir la oposición no cambia nada. Con la
oposición el backend deja de ofrecer la encuesta. El acceso está en "Tu cuenta" (menú del riel y
menú móvil), solo cuando hay un participante.

## Correr la app contra el backend local

1. En el repositorio del backend: `scripts/gen-env .env` y
   `NUKYRO_ORIGIN=http://localhost:3000 docker compose -f compose.yaml -f compose.test.yaml up -d --build --wait proxy`.
2. Copia la CA de Caddy: `docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt ./caddy-root.crt`
   (no la subas a git) y el puerto del emisor: `docker compose -f compose.yaml -f compose.test.yaml port issuer 8080`.
3. En el `.env` del frontend: `MOCK_BACKEND=false`, `BACKEND_URL=https://localhost:8443`,
   `NUKYRO_ORIGIN=http://localhost:3000` e `IDENTITY_ISSUER_URL=http://127.0.0.1:<puerto>`.
4. Arranca Next con la CA: `NODE_EXTRA_CA_CERTS=<ruta>/caddy-root.crt npm run dev`. El navegador no
   necesita HTTPS: solo el servidor de Next habla con el backend.

La prueba de punta a punta contra este entorno (`npm run e2e:backend`) y los problemas de Windows al
levantarlo están en [`e2e-backend.md`](e2e-backend.md).

## Pendiente

- Nada de identidad: Cognito quedó en F1 (ver `progreso-conexion.md`).
