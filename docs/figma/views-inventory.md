# Inventario de vistas (progreso)

Fuente: página de Figma **"Vistas · Rediseño C2"** (nodo `275:394`) para escritorio, y página **"Vistas · Móvil"** (nodo `175:394`) para móvil. La página "Vistas" (versión anterior) se ignora.

Cada fila es una vista numerada según la sección de Figma (00–12). Cada vista tiene estado separado para web (escritorio), móvil y conexión con backend.

Valores de estado: **Terminado**, **En proceso**, **Pendiente**.

Medidas de referencia: escritorio 1440 px de ancho, móvil 390 × 844 px.

## Resumen

| # | Vista | Frames escritorio | Frames móvil | Estado web | Estado móvil | Estado backend | Observaciones |
|---|-------|-------------------|--------------|------------|--------------|----------------|---------------|
| 00 | Acceso: login, registro y recuperación | 3 | 3 | Pendiente | Pendiente | Pendiente | Login, registro sin aviso y registro con aviso marcado. La sección se llama "recuperación", pero no hay frame de recuperación en Figma. |
| 01 | Bienvenida: estados de sesión | 6 vistas + 2 ventanas | 6 vistas | Pendiente | Pendiente | Pendiente | Estados: sin sesión, sesión en curso, experiencia terminada, comprobando sesión, error de comprobación y confirmar nueva sesión. La ventana "¿Comenzar una nueva sesión?" existe solo en escritorio. |
| 02 | Instrucciones e información previa | 2 | 2 | Pendiente | Pendiente | Pendiente | Incluye detalle del aviso. |
| 03 | Evaluación inicial: preguntas y envío | 6 | 6 | Pendiente | Pendiente | Pendiente | Estados: pregunta sin responder, última pregunta, revisión antes de enviar, enviando, error de envío y enviada. |
| 04 | Introducción al caso | 1 | 1 | Pendiente | Pendiente | Pendiente | El frame móvil se llama "Layouts (copia)". Revisar el nombre antes de implementar. |
| 05 | Simulador de decisiones | 3 | 1 | Pendiente | Pendiente | Pendiente | Escritorio tiene opción seleccionada y contexto abierto. Móvil solo tiene el estado base. |
| 06 | Información de apoyo | 1 | 1 | Pendiente | Pendiente | Pendiente | |
| 07 | Confirmación de decisión | 1 + 1 ventana | 1 | Pendiente | Pendiente | Pendiente | La ventana "Confirma tu decisión" existe solo en escritorio. |
| 08 | Desenlace del caso | 1 | 1 | Pendiente | Pendiente | Pendiente | |
| 09 | Recorrido y retroalimentación | 1 | 1 | Pendiente | Pendiente | Pendiente | |
| 10 | Evaluación posterior (postest) | 1 | 1 | Pendiente | Pendiente | Pendiente | |
| 11 | Transferencia: respuesta, revisión y envío | 3 + 2 ventanas | 3 | Pendiente | Pendiente | Pendiente | Ventanas de situaciones pendientes y de finalizar evaluación, solo en escritorio. |
| 12 | Resumen: estados de resultados | 3 | 3 | Pendiente | Pendiente | Pendiente | Estados: resultados disponibles, evaluaciones pendientes y comparación pendiente. |

## Detalle por vista

Los IDs de Figma sirven para localizar cada frame con `get_design_context`.

### 00 · Acceso

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Login · Correo y contraseña | 276:395 | 176:395 | Pendiente | Pendiente |
| Registro · Aviso sin marcar | 276:501 | 180:522 | Pendiente | Pendiente |
| Registro · Aviso marcado | 276:611 | 180:607 | Pendiente | Pendiente |

### 01 · Bienvenida

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Sin sesión | 276:724 | 180:695 | Pendiente | Pendiente |
| Sesión en curso | 276:820 | 180:770 | Pendiente | Pendiente |
| Experiencia terminada | 276:918 | 180:846 | Pendiente | Pendiente |
| Comprobando sesión | 276:1016 | 180:922 | Pendiente | Pendiente |
| Error de comprobación | 276:1118 | 180:997 | Pendiente | Pendiente |
| Confirmar nueva sesión | 276:1220 | 180:1072 | Pendiente | Pendiente |
| Ventana · ¿Comenzar una nueva sesión? | 276:1318 | — | Pendiente | Pendiente |

### 02 · Instrucciones e información previa

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Instrucciones e información previa | 277:395 | 180:1167 | Pendiente | Pendiente |
| Detalle del aviso | 277:577 | 180:1294 | Pendiente | Pendiente |

### 03 · Evaluación inicial

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Pregunta sin responder | 277:795 | 180:3073 | Pendiente | Pendiente |
| Última pregunta · selección de ejemplo | 277:903 | 180:3171 | Pendiente | Pendiente |
| Revisión antes de enviar | 277:1013 | 180:3269 | Pendiente | Pendiente |
| Enviando evaluación | 277:1140 | 180:3362 | Pendiente | Pendiente |
| Error de envío | 277:1231 | 180:3426 | Pendiente | Pendiente |
| Evaluación enviada | 277:1316 | 180:3493 | Pendiente | Pendiente |

### 04 · Introducción al caso

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Introducción al caso | 279:395 | 180:3559 | Pendiente | Pendiente |

### 05 · Simulador de decisiones

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Simulador de decisiones | 279:495 | 176:475 | Pendiente | Pendiente |
| Opción seleccionada | 279:605 | — | Pendiente | — |
| Contexto del caso abierto | 279:717 | — | Pendiente | — |

### 06 · Información de apoyo

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Información de apoyo | 279:872 | 180:3630 | Pendiente | Pendiente |

### 07 · Confirmación de decisión

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Confirmación de decisión | 279:1027 | 180:3765 | Pendiente | Pendiente |
| Ventana · Confirma tu decisión | 279:1139 / 279:1141 | — | Pendiente | — |

### 08 · Desenlace del caso

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Desenlace del caso | 279:1179 | 180:3886 | Pendiente | Pendiente |

### 09 · Recorrido y retroalimentación

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Recorrido y retroalimentación | 279:1280 | 180:3970 | Pendiente | Pendiente |

### 10 · Evaluación posterior

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Postest | 280:395 | 180:4082 | Pendiente | Pendiente |

### 11 · Transferencia

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Transferencia del aprendizaje | 280:508 | 180:4180 | Pendiente | Pendiente |
| Revisión de situaciones pendientes | 280:632 | 180:4269 | Pendiente | Pendiente |
| Confirmación de envío | 280:779 | 180:4377 | Pendiente | Pendiente |
| Ventana · Tienes situaciones pendientes | 280:753 / 280:755 | — | Pendiente | — |
| Ventana · ¿Finalizar la evaluación? | 280:899 / 280:901 | — | Pendiente | — |

### 12 · Resumen

| Frame | ID escritorio | ID móvil | Estado web | Estado móvil |
|-------|---------------|----------|------------|--------------|
| Resultados disponibles | 280:922 | 176:551 | Pendiente | Pendiente |
| Evaluaciones pendientes | 280:1082 | 180:4485 | Pendiente | Pendiente |
| Comparación pendiente | 280:1245 | 180:4590 | Pendiente | Pendiente |

## Notas

- El estado es **Pendiente** en todas las vistas porque en `dev` solo existe `src/app/page.tsx` y la carpeta `playground`. No hay rutas de estas vistas todavía.
- Estado backend: no encontré integración con backend en el repo. Se deja como **Pendiente**.
- Para mantener el inventario, actualiza el estado por vista cuando se implemente. Si una vista cambia en Figma, actualiza también su ID.
