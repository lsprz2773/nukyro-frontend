# Contrato del BFF con el backend

El navegador solo habla con Next. Next (el BFF) habla con el backend en `BACKEND_URL` y guarda los
tokens en cookies httpOnly, así que el JavaScript del navegador nunca los ve. Los tipos de este
documento están en `src/lib/server/contracts.ts`; si el backend cambia algo, se ajusta ahí.

Mientras `MOCK_BACKEND=true`, `src/lib/server/mock-backend.ts` responde estos mismos endpoints con
datos de ejemplo.

## Reglas generales

- Cuerpos en JSON (`Content-Type: application/json`).
- Las rutas que necesitan sesión reciben `Authorization: Bearer <accessToken>`.
- Los errores (4xx y 5xx) responden `{ "error": { "code": "...", "message": "..." } }`.
- Un `401` en una ruta con sesión hace que el BFF renueve los tokens una sola vez con
  `/auth/refresh` y repita la petición. Si la renovación falla, borra las cookies y manda al login.
- Ninguna respuesta debe redirigir (`3xx`): el BFF llama con `redirect: "error"`.

## Tokens

Respuesta de login, registro, invitado y renovación (`AuthTokens`):

```json
{
  "tokenType": "Bearer",
  "accessToken": "…",
  "expiresIn": 900,
  "refreshToken": "…",
  "refreshExpiresIn": 604800
}
```

`expiresIn` y `refreshExpiresIn` van en segundos y fijan la expiración de cada cookie.

## Endpoints

| Método y ruta | Sesión | Petición | Respuesta correcta | Errores que el BFF distingue |
| --- | --- | --- | --- | --- |
| `POST /auth/login` | No | `{ email, password }` | `200` `AuthTokens` | `401 invalid_credentials`, `422 validation_failed` |
| `POST /auth/register` | No | `{ email, password, privacyNoticeRead }` | `201` `AuthTokens` | `409 email_taken`, `422 validation_failed` |
| `POST /auth/guest` | No | `{}` | `201` `AuthTokens` | — |
| `POST /auth/refresh` | No | `{ refreshToken }` | `200` `AuthTokens` (puede rotar el refresh token) | `401 invalid_refresh_token` |
| `POST /auth/logout` | Sí | `{ refreshToken }` | `204` sin cuerpo | — (el BFF borra las cookies aunque falle) |
| `GET /auth/me` | Sí | — | `200` `SessionResponse` | `401 invalid_token` |

`SessionResponse`:

```json
{
  "account": { "kind": "user", "id": "u_123", "email": "ana@correo.com" },
  "journey": { "status": "not-started" }
}
```

- `account.kind` es `"user"` (cuenta registrada) o `"guest"` (sin `email`, para "Continuar sin
  cuenta").
- `journey.status` es `"not-started"`, `"in-progress"` o `"finished"` y decide el estado de la
  Bienvenida.

## Pendiente de acordar

- Si `/auth/guest` se queda (depende de cómo funcione "Continuar sin cuenta").
- Recuperación de contraseña.
- Endpoints del recorrido (respuestas del pretest, decisiones del caso, postest y resumen).
