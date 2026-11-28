# Inventario de vistas (progreso)

Fuente: página de Figma **"Vistas · Rediseño C2"** (nodo `275:394`) para escritorio y **"Vistas · Móvil"** (nodo `175:394`) para móvil. La página "Vistas" (versión anterior) se ignora.

Una fila por frame. Escritorio y móvil van en filas separadas, aunque sean la misma vista.

Valores de estado: **Terminado**, **En proceso**, **Pendiente**. Estado backend: **Terminado**, **En proceso**, **Pendiente**.

Medidas: escritorio 1440 px de ancho, móvil 390 × 844 px.

| # | Sección | Vista (nombre en Figma) | Plataforma | ID Figma | Medidas (px) | Estado | Estado backend | Observaciones |
|---|---------|-------------------------|------------|----------|--------------|--------|----------------|---------------|
| 1 | 00 · Acceso — Login, registro y recuperación | Acceso — Login · Correo y contraseña | Escritorio | 276:395 | 1440×1071 | Terminado | Pendiente | Ruta `/login` (`src/features/access/LoginView.tsx`). Validación solo en el cliente; al enviar lleva a Bienvenida. TODO(backend): iniciar sesión y recuperar contraseña. Se omitió la etiqueta "Ilustración · acceso" (nota de diseño) |
| 2 | 00 · Acceso — Login, registro y recuperación | Acceso — Registro · Aviso sin marcar | Escritorio | 276:501 | 1440×1103 | Terminado | Pendiente | Ruta `/register` (`src/features/access/RegisterView.tsx`). Contraseña de al menos 8 caracteres; el aviso es opcional. TODO(backend): crear la cuenta. Se omitió la etiqueta "Ilustración · acceso" |
| 3 | 00 · Acceso — Login, registro y recuperación | Acceso — Registro · Aviso marcado | Escritorio | 276:611 | 1440×1103 | Terminado | Pendiente | Ruta `/register` al marcar la casilla del aviso (estado de interacción, no necesita `?state=`) |
| 4 | 01 · Bienvenida — Estados de sesión | Vista 01 — Bienvenida · Sin sesión | Escritorio | 276:724 | 1440×1110 | Terminado | Pendiente | Ruta `/` (`src/features/welcome/WelcomeView.tsx`), estado por defecto. Vista previa con `?state=none` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda. Se omitió la etiqueta "Imagen · cambia por etapa" |
| 5 | 01 · Bienvenida — Estados de sesión | Vista 01 — Bienvenida · Sesión en curso | Escritorio | 276:820 | 1440×1088 | Terminado | Pendiente | Ruta `/`. "Reanudar" lleva al simulador (TODO(backend): retomar la última etapa confirmada). Vista previa con `?state=in-progress` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 6 | 01 · Bienvenida — Estados de sesión | Vista 01 — Bienvenida · Experiencia terminada | Escritorio | 276:918 | 1440×1110 | Terminado | Pendiente | Ruta `/`. "Consultar mi resumen" lleva a `/summary`. Vista previa con `?state=finished` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 7 | 01 · Bienvenida — Estados de sesión | Vista 01 — Bienvenida · Comprobando sesión | Escritorio | 276:1016 | 1440×1110 | Terminado | Pendiente | Ruta `/`. Botón deshabilitado con indicador girando (se detiene con movimiento reducido). Vista previa con `?state=checking` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 8 | 01 · Bienvenida — Estados de sesión | Vista 01 — Bienvenida · Error de comprobación | Escritorio | 276:1118 | 1440×1101 | Terminado | Pendiente | Ruta `/`. "Reintentar" simula la comprobación (TODO(backend)) y vuelve a "Sin sesión". Vista previa con `?state=error` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 9 | 01 · Bienvenida — Estados de sesión | Vista 01 — Bienvenida · Confirmar nueva sesión | Escritorio | 276:1220 | 1440×1088 | Terminado | Pendiente | Ruta `/`: "Sesión en curso" con la ventana abierta al pulsar "Comenzar nueva sesión". Vista previa con `?state=confirm-new` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 10 | 02 · Instrucciones e información previa | Vista 02 — Instrucciones e información previa | Escritorio | 277:395 | 1440×1632 | Terminado | Pendiente | Ruta `/instructions` (`src/features/instructions/InstructionsView.tsx`). "Volver" lleva a Bienvenida y "Continuar al pretest" a `/pretest`. Los textos de datos son ilustrativos (TODO(backend): aviso definitivo). Se omitió la etiqueta "Ilustración · antes de comenzar" |
| 11 | 02 · Instrucciones e información previa | Vista 02 — Información previa · Detalle del aviso | Escritorio | 277:577 | 1440×1632 | Terminado | Pendiente | Ruta `/instructions` al pulsar "Consultar información completa": panel lateral de 520 px (`src/features/instructions/NoticeDetail.tsx`). Esc, el velo, la X y "Volver a instrucciones" lo cierran. Vista previa con `?state=notice` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 12 | 03 · Evaluación inicial — Preguntas y envío | Vista 03 — Evaluación inicial · Pregunta sin responder | Escritorio | 277:795 | 1440×1095 | Terminado | Pendiente | Ruta `/pretest` (`src/features/pretest`). No se avanza sin elegir opción. Preguntas 2 a 4 con opciones de ejemplo (Figma solo muestra la respuesta elegida). TODO(backend): preguntas reales y guardar respuestas. Vista previa con `?state=question` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 13 | 03 · Evaluación inicial — Preguntas y envío | Vista 03 — Última pregunta · Selección de ejemplo | Escritorio | 277:903 | 1440×1097 | Terminado | Pendiente | Ruta `/pretest`. Pregunta 5 con la opción B elegida y las anteriores respondidas (ejemplo de Figma); lleva a la revisión. Vista previa con `?state=last-question` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 14 | 03 · Evaluación inicial — Preguntas y envío | Vista 03 — Revisión antes de enviar | Escritorio | 277:1013 | 1440×1165 | Terminado | Pendiente | Ruta `/pretest`. "Editar" vuelve a esa pregunta; "Enviar evaluación" inicia el envío. Vista previa con `?state=review` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 15 | 03 · Evaluación inicial — Preguntas y envío | Vista 03 — Enviando evaluación | Escritorio | 277:1140 | 1440×1024 | Terminado | Pendiente | Ruta `/pretest`. Envío simulado (TODO(backend)): tras un momento pasa a "Evaluación enviada". Vista previa con `?state=sending` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 16 | 03 · Evaluación inicial — Preguntas y envío | Vista 03 — Error de envío | Escritorio | 277:1231 | 1440×1024 | Terminado | Pendiente | Ruta `/pretest`. "Reintentar envío" vuelve a enviar y "Volver a revisión" regresa a la lista. Vista previa con `?state=error` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 17 | 03 · Evaluación inicial — Preguntas y envío | Vista 03 — Evaluación enviada | Escritorio | 277:1316 | 1440×1024 | Pendiente | Pendiente |  |
| 18 | 04 · Introducción al caso | Vista 04 — Introducción al caso | Escritorio | 279:395 | 1440×1048 | Pendiente | Pendiente |  |
| 19 | 05 · Simulador de decisiones | Vista 05 — Simulador de decisiones | Escritorio | 279:495 | 1440×1024 | Pendiente | Pendiente |  |
| 20 | 05 · Simulador de decisiones | Vista 05 — Opción seleccionada | Escritorio | 279:605 | 1440×1024 | Pendiente | Pendiente |  |
| 21 | 05 · Simulador de decisiones | Vista 05 — Contexto del caso abierto | Escritorio | 279:717 | 1440×1024 | Pendiente | Pendiente |  |
| 22 | 06 · Información de apoyo | Vista 06 — Información de apoyo | Escritorio | 279:872 | 1440×1024 | Pendiente | Pendiente |  |
| 23 | 07 · Confirmación de decisión | Vista 07 — Confirmación de decisión | Escritorio | 279:1027 | 1440×1024 | Pendiente | Pendiente |  |
| 24 | 08 · Desenlace del caso | Vista 08 — Desenlace del caso | Escritorio | 279:1179 | 1440×1024 | Pendiente | Pendiente |  |
| 25 | 09 · Recorrido y retroalimentación | Vista 09 — Recorrido y retroalimentación | Escritorio | 279:1280 | 1440×1447 | Pendiente | Pendiente |  |
| 26 | 10 · Evaluación posterior | Vista 10 — Postest | Escritorio | 280:395 | 1440×1046 | Pendiente | Pendiente |  |
| 27 | 11 · Transferencia — Respuesta, revisión y envío | Vista 11 — Transferencia del aprendizaje | Escritorio | 280:508 | 1440×1024 | Pendiente | Pendiente |  |
| 28 | 11 · Transferencia — Respuesta, revisión y envío | Vista 11 — Revisión de situaciones pendientes | Escritorio | 280:632 | 1440×1024 | Pendiente | Pendiente |  |
| 29 | 11 · Transferencia — Respuesta, revisión y envío | Vista 11 — Confirmación de envío | Escritorio | 280:779 | 1440×1024 | Pendiente | Pendiente |  |
| 30 | 12 · Resumen — Estados de resultados | Vista 12 — Resumen · Resultados disponibles | Escritorio | 280:922 | 1440×1391 | Pendiente | Pendiente |  |
| 31 | 12 · Resumen — Estados de resultados | Vista 12 — Resumen · Evaluaciones pendientes | Escritorio | 280:1082 | 1440×1391 | Pendiente | Pendiente |  |
| 32 | 12 · Resumen — Estados de resultados | Vista 12 — Resumen · Comparación pendiente | Escritorio | 280:1245 | 1440×1391 | Pendiente | Pendiente |  |
| 33 | 00 · Acceso — Login, registro y variantes | Móvil · Acceso — Login · Correo y contraseña | Móvil | 176:395 | 390×844 | Terminado | Pendiente | Ruta `/login`, misma vista que escritorio debajo de 1024 px. Incluye mostrar u ocultar contraseña |
| 34 | 00 · Acceso — Login, registro y variantes | Móvil · Acceso — Registro · Aviso sin marcar | Móvil | 180:522 | 390×844 | Terminado | Pendiente | Ruta `/register`, debajo de 1024 px. Casilla con los glifos ☐ / ☑ del diseño |
| 35 | 00 · Acceso — Login, registro y variantes | Móvil · Acceso — Registro · Aviso marcado | Móvil | 180:607 | 390×844 | Terminado | Pendiente | Ruta `/register` al marcar la casilla. El glifo ☑ depende de la fuente del sistema y puede verse un poco distinto al de Figma |
| 36 | 01 · Bienvenida — Estados de sesión | Móvil · Vista 01 — Bienvenida · Sin sesión | Móvil | 180:695 | 390×844 | Terminado | Pendiente | Ruta `/` debajo de 1024 px. Vista previa con `?state=none` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 37 | 01 · Bienvenida — Estados de sesión | Móvil · Vista 01 — Bienvenida · Sesión en curso | Móvil | 180:770 | 390×844 | Terminado | Pendiente | Ruta `/` debajo de 1024 px. Vista previa con `?state=in-progress` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 38 | 01 · Bienvenida — Estados de sesión | Móvil · Vista 01 — Bienvenida · Experiencia terminada | Móvil | 180:846 | 390×844 | Terminado | Pendiente | Ruta `/` debajo de 1024 px. Vista previa con `?state=finished` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 39 | 01 · Bienvenida — Estados de sesión | Móvil · Vista 01 — Bienvenida · Comprobando sesión | Móvil | 180:922 | 390×844 | Terminado | Pendiente | Ruta `/` debajo de 1024 px. Vista previa con `?state=checking` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 40 | 01 · Bienvenida — Estados de sesión | Móvil · Vista 01 — Bienvenida · Error de comprobación | Móvil | 180:997 | 390×844 | Terminado | Pendiente | Ruta `/` debajo de 1024 px. Vista previa con `?state=error` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 41 | 01 · Bienvenida — Estados de sesión | Móvil · Vista 01 — Bienvenida · Confirmar nueva sesión | Móvil | 180:1072 | 390×844 | Terminado | Pendiente | Ruta `/` debajo de 1024 px, ventana móvil con botón cerrar. Vista previa con `?state=confirm-new` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 42 | 02 · Instrucciones e información previa | Móvil · Vista 02 — Instrucciones e información previa | Móvil | 180:1167 | 390×844 | Terminado | Pendiente | Ruta `/instructions` debajo de 1024 px. La barra de progreso sigue la etapa real (en Figma el relleno es fijo) |
| 43 | 02 · Instrucciones e información previa | Móvil · Vista 02 — Información previa · Detalle del aviso | Móvil | 180:1294 | 390×844 | Terminado | Pendiente | Ruta `/instructions` debajo de 1024 px: ventana con el aviso. Vista previa con `?state=notice` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 44 | 03 · Evaluación inicial — Preguntas y envío | Móvil · Vista 03 — Evaluación inicial · Pregunta sin responder | Móvil | 180:3073 | 390×844 | Terminado | Pendiente | Ruta `/pretest` debajo de 1024 px. "Siguiente pregunta" queda deshabilitado hasta elegir una opción (en Figma se ve activo). Vista previa con `?state=question` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 45 | 03 · Evaluación inicial — Preguntas y envío | Móvil · Vista 03 — Última pregunta · Selección de ejemplo | Móvil | 180:3171 | 390×844 | Terminado | Pendiente | Ruta `/pretest` debajo de 1024 px. Vista previa con `?state=last-question` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 46 | 03 · Evaluación inicial — Preguntas y envío | Móvil · Vista 03 — Revisión antes de enviar | Móvil | 180:3269 | 390×844 | Terminado | Pendiente | Ruta `/pretest` debajo de 1024 px. Vista previa con `?state=review` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 47 | 03 · Evaluación inicial — Preguntas y envío | Móvil · Vista 03 — Enviando evaluación | Móvil | 180:3362 | 390×844 | Terminado | Pendiente | Ruta `/pretest` debajo de 1024 px. Vista previa con `?state=sending` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 48 | 03 · Evaluación inicial — Preguntas y envío | Móvil · Vista 03 — Error de envío | Móvil | 180:3426 | 390×844 | Terminado | Pendiente | Ruta `/pretest` debajo de 1024 px. Vista previa con `?state=error` (solo con `NUKYRO_PREVIEW_ENABLED=true`); al conectar el backend, decidir si esta vista previa se retira o se queda |
| 49 | 03 · Evaluación inicial — Preguntas y envío | Móvil · Vista 03 — Evaluación enviada | Móvil | 180:3493 | 390×844 | Pendiente | Pendiente |  |
| 50 | 04 · Introducción al caso | Móvil · Vista 04 — Introducción al caso · Layouts (copia) | Móvil | 180:3559 | 390×844 | Pendiente | Pendiente | Nombre "Layouts (copia)" en Figma, revisar |
| 51 | 05 · Simulador de decisiones | Móvil · Vista 05 — Simulador de decisiones | Móvil | 176:475 | 390×844 | Pendiente | Pendiente |  |
| 52 | 06 · Información de apoyo | Móvil · Vista 06 — Información de apoyo | Móvil | 180:3630 | 390×844 | Pendiente | Pendiente |  |
| 53 | 07 · Confirmación de decisión | Móvil · Vista 07 — Confirmación de decisión | Móvil | 180:3765 | 390×844 | Pendiente | Pendiente |  |
| 54 | 08 · Desenlace del caso | Móvil · Vista 08 — Desenlace del caso | Móvil | 180:3886 | 390×844 | Pendiente | Pendiente |  |
| 55 | 09 · Recorrido y retroalimentación | Móvil · Vista 09 — Recorrido y retroalimentación | Móvil | 180:3970 | 390×844 | Pendiente | Pendiente |  |
| 56 | 10 · Evaluación posterior | Móvil · Vista 10 — Postest | Móvil | 180:4082 | 390×844 | Pendiente | Pendiente |  |
| 57 | 11 · Transferencia — Respuesta, revisión y envío | Móvil · Vista 11 — Transferencia del aprendizaje | Móvil | 180:4180 | 390×844 | Pendiente | Pendiente |  |
| 58 | 11 · Transferencia — Respuesta, revisión y envío | Móvil · Vista 11 — Revisión de situaciones pendientes | Móvil | 180:4269 | 390×844 | Pendiente | Pendiente |  |
| 59 | 11 · Transferencia — Respuesta, revisión y envío | Móvil · Vista 11 — Confirmación de envío | Móvil | 180:4377 | 390×844 | Pendiente | Pendiente |  |
| 60 | 12 · Resumen — Estados de resultados | Móvil · Vista 12 — Resumen · Resultados disponibles | Móvil | 176:551 | 390×844 | Pendiente | Pendiente |  |
| 61 | 12 · Resumen — Estados de resultados | Móvil · Vista 12 — Resumen · Evaluaciones pendientes | Móvil | 180:4485 | 390×844 | Pendiente | Pendiente |  |
| 62 | 12 · Resumen — Estados de resultados | Móvil · Vista 12 — Resumen · Comparación pendiente | Móvil | 180:4590 | 390×844 | Pendiente | Pendiente |  |

Total de vistas de escritorio: 32

Total de vistas de móvil: 30

## Ventanas emergentes

Ventanas que aparecen sobre una vista. No cuentan como vistas. Cada una tiene su frame de pantalla completa (1440 px) y su ventana sola. La vista padre se infiere por el orden de los frames en Figma.

| # | Ventana (nombre en Figma) | Vista padre | ID Figma | Medidas (px) | Estado | Estado backend | Observaciones |
|---|---------------------------|-------------|----------|--------------|--------|----------------|---------------|
| 1 | ¿Comenzar una nueva sesión? (pantalla completa) | Vista 01 — Bienvenida · Confirmar nueva sesión | 276:1318 | 1440×1088 | Terminado | Pendiente | Velo rgba(20, 20, 40, 0.45) sobre toda la pantalla (`src/components/ui/Modal.tsx`). Esc y el velo la cierran |
| 2 | Ventana sola | Vista 01 — Bienvenida · Confirmar nueva sesión | 276:1320 | 560×359 | Terminado | Pendiente | `src/features/welcome/NewSessionDialog.tsx`. "Conservar mi sesión" cierra, "Continuar" lleva a instrucciones. TODO(backend): descartar la sesión anterior |
| 3 | Confirma tu decisión (pantalla completa) | Vista 07 — Confirmación de decisión | 279:1139 | 1440×1024 | Pendiente | Pendiente |  |
| 4 | Ventana sola | Vista 07 — Confirmación de decisión | 279:1141 | 600×549 | Pendiente | Pendiente |  |
| 5 | Tienes situaciones pendientes (pantalla completa) | Vista 11 — Revisión de situaciones pendientes | 280:753 | 1440×1024 | Pendiente | Pendiente |  |
| 6 | Ventana sola | Vista 11 — Revisión de situaciones pendientes | 280:755 | 560×390 | Pendiente | Pendiente |  |
| 7 | ¿Finalizar la evaluación? (pantalla completa) | Vista 11 — Confirmación de envío | 280:899 | 1440×1024 | Pendiente | Pendiente |  |
| 8 | Ventana sola | Vista 11 — Confirmación de envío | 280:901 | 560×347 | Pendiente | Pendiente |  |
