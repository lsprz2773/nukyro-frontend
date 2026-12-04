# Plan de pruebas · Nukyro

Validación del funcionamiento, conformidad con WCAG 2.2 nivel AA y preparación para la demostración
con personas sordas.

- Fecha de ejecución: 2026-12-04
- Versión probada: frontend `dev` en `ca5f757`, más la corrección A-1 de la sección 4.3
- Producción: https://nukyro.asolo.tech
- Norma de referencia: WCAG 2.2 (W3C), niveles A y AA.

## 1. Objetivo y alcance

| Objetivo | Cómo se comprueba |
|---|---|
| La aplicación funciona de principio a fin | Regresión automática: lint, tipos, unitarias, e2e en escritorio y móvil, compilación |
| Cumple WCAG 2.2 AA | Auditoría automática (axe-core) más comprobaciones medidas y revisión manual |
| Es usable por personas sordas | Revisión de criterios críticos para sordera y sesión con participantes (fase 3) |
| Está lista para la demostración | Lista de verificación previa con criterio de salida (fase 4) |

Fuera de alcance: el panel de administración (F4, aún no existe) y las pruebas de carga del backend.

## 2. Perfil de las personas usuarias y riesgos

Las personas sordas pueden usar pantalla, teclado, ratón y táctil sin limitación. Las barreras
habituales para ellas son otras:

1. **Contenido sonoro sin alternativa:** video sin subtítulos, avisos por sonido, alertas de audio.
2. **Canales de voz:** verificación o soporte por teléfono o llamada.
3. **Texto denso:** para quien tiene la Lengua de Señas Mexicana (LSM) como primera lengua, el español
   escrito es una segunda lengua. Párrafos largos y vocabulario técnico o legal pesan más.
4. **Retroalimentación poco visible:** errores o confirmaciones que solo se notan por un cambio sutil.
5. **Límites de tiempo:** leer en segunda lengua lleva más tiempo.

## 3. Fase 1 · Funcionamiento (regresión automática)

| Prueba | Comando | Resultado |
|---|---|---|
| Lint | `npm run lint` | Pasa |
| Tipos | `npm run typecheck` | Pasa |
| Unitarias y de componentes | `npx vitest run` | **344 de 344 pasan** (53 archivos) |
| e2e escritorio (1440 px) y móvil (390 px), backend simulado | `npx playwright test` | **116 pasan**, 2 omitidas (solo escritorio), 2 fallan |
| Compilación de producción | `npm run build` | Pasa |
| Salud de producción | `GET /api/v1/health` | `200 {"status":"ok"}` en `nukyro.asolo.tech` y `api.asolo.tech` |
| Herramientas de desarrollo ocultas en producción | `/design-system`, `/playground` | `404` en ambas, como debe ser |

**Las 2 fallas e2e son intermitencias conocidas** (registradas en `HANDOFF.md` §6), no errores
funcionales: «shows the notice in force» y «register, sign out and sign in again». Ejecutadas solas
pasan **3 de 3 veces**. Fallan solo con la suite completa sobre `next dev`, por la carga del servidor de
desarrollo.

## 4. Fase 2 · Accesibilidad WCAG 2.2 AA

### 4.1 Auditoría automática

`a11y/audit.spec.ts` recorre **26 vistas y estados** (todo el recorrido más errores, confirmaciones y
modales) en escritorio y móvil: **52 combinaciones**. En cada una:

| Comprobación | Criterio | Resultado final |
|---|---|---|
| axe-core 4.14, reglas `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` | Varios | **0 violaciones** |
| Sin desplazamiento horizontal a 320 px | 1.4.10 Reflow | Pasa en todas |
| Sin desplazamiento horizontal con el texto al 200 % | 1.4.4 Cambio de tamaño | Pasa en todas |
| Texto no recortado con el espaciado de WCAG | 1.4.12 Espaciado del texto | Pasa en todas |
| Indicador de foco en cada control al navegar con Tab | 2.4.7 Foco visible | Pasa (ver nota) |
| Sin `<audio>` ni `<video>` | 1.2.x | No hay medios |

Nota sobre el foco: el script marcó los campos de texto y `nextjs-portal`. Los campos sí tienen foco
visible (borde azul de 2 px en su contenedor). `nextjs-portal` es el indicador de Next.js que solo
existe en desarrollo.

Además, contra **producción** (solo lectura, sin enviar formularios): `/`, `/login`, `/register`,
`/forgot-password`, `/instructions` y `/pretest` en escritorio y móvil. Resultado: **0 violaciones AA**,
sin audio ni video, carga de 0.8 a 3.1 s.

Cómo repetirla:

```bash
npm i --no-save axe-core            # o AXE_PATH=<ruta a axe.min.js>
export PLAYWRIGHT_CHROMIUM_EXECUTABLE=$(ls -d ~/Library/Caches/ms-playwright/chromium_headless_shell-1254/*/chrome-headless-shell | head -1)
npx playwright test -c playwright.a11y.config.ts
# Hallazgos en a11y/results/desktop.jsonl y mobile.jsonl
```

### 4.2 Contraste medido a mano (1.4.3)

axe no puede calcular el contraste del texto sobre degradados, así que se midió aparte, píxel a píxel
y con la posición exacta de las letras sobre el degradado:

| Elemento | Contraste mínimo | Mínimo exigido | Resultado |
|---|--:|--:|---|
| Texto blanco en botones con degradado (peor caso: «Confirmar y continuar» a 320 px) | 4.88:1 | 4.5:1 | Pasa |
| Títulos con palabra en degradado (32 px, negrita: texto grande) | 3.94:1 | 3:1 | Pasa |
| «Consejo de Nukyo» (degradado, 14 px) | 5.13:1 | 4.5:1 | Pasa |
| Texto gris `brand-stone` sobre el fondo degradado móvil | 4.74:1 | 4.5:1 | Pasa (justo) |

### 4.3 Hallazgo corregido

| # | Hallazgo | Criterio | Severidad | Estado |
|---|---|---|---|---|
| A-1 | En móvil, el texto completo del Aviso de Privacidad (`/instructions` → «Consultar información completa») se desplaza dentro de una caja a la que no se llega con el teclado | 2.1.1 Teclado (A) | Media | **Corregido** en `src/features/instructions/NoticeDetail.tsx`: la caja recibe el foco, tiene nombre («Texto del aviso») y anillo de foco. Auditoría repetida: 0 violaciones |

### 4.4 Criterios críticos para personas sordas (revisión manual y de código)

| Criterio | Qué se revisó | Resultado |
|---|---|---|
| 1.2.1, 1.2.2, 1.2.4, 1.2.5 Medios | No hay audio ni video en la aplicación | No aplica: cumple |
| 1.3.3 Características sensoriales | Ninguna instrucción dice «escucha» o depende del sonido | Cumple |
| Canales sin voz | Registro con código por correo; sin teléfono, llamada ni WhatsApp | Cumple |
| 2.2.1 Tiempo ajustable | Sin cuentas regresivas ni cierres por tiempo; la sesión anónima y el token se renuevan solos | Cumple |
| 2.2.2 Pausar, detener, ocultar | Nukyo queda en idle en bucle (sigue el puntero) y sus reacciones duran 2,4 s; la preferencia "Reducidas" o "Sin animaciones" del menú, siempre disponible, lo detiene, y se respeta la del sistema | Cumple |
| 2.3.1 Destellos | Animaciones suaves (`grow`, `pop`, `enter`, `leave`), sin destellos | Cumple (confirmar a la vista en la fase 3) |
| 3.2.6 Ayuda consistente | «Ayuda» siempre en el mismo lugar del menú | Cumple |
| 3.3.1 y 3.3.3 Errores | Mensaje de texto junto al campo, foco al primer error, icono además del color (pruebas unitarias de acceso) | Cumple |
| 4.1.3 Mensajes de estado | 34 regiones `aria-live` / `role=status` / `role=alert` | Cumple |
| 3.1.1 Idioma | `lang="es-MX"` | Cumple |
| 3.1.5 Nivel de lectura (AAA, no exigido) | Aviso de Privacidad y caso con texto extenso | **Riesgo de usabilidad**, se mide en la fase 3 |

**Conclusión de la fase 2: la aplicación cumple WCAG 2.2 AA en lo que se puede comprobar de forma
automática y por revisión.** Una declaración formal de conformidad requiere además la fase 3.

## 5. Fase 3 · Sesión con personas sordas (pendiente de realizar)

### 5.1 Preparación

- 3 a 5 participantes mayores de 18 años (la aplicación lo exige).
- Intérprete de LSM durante toda la sesión, sobre todo para el consentimiento y la entrevista final.
- Consentimiento informado por escrito, en español sencillo, y explicado en LSM.
- Dispositivos: una laptop y un celular, con la aplicación ya abierta en `https://nukyro.asolo.tech`.
- Modo **sin cuenta** («Continuar sin cuenta»): no depende del correo de confirmación.
- Una persona observa y anota; no se ayuda a la participante salvo que se bloquee más de 2 minutos.

### 5.2 Tareas

| # | Tarea | Éxito si… |
|---|---|---|
| T1 | Empezar desde la bienvenida y aceptar los documentos | Llega al pretest y sabe qué aceptó |
| T2 | Responder el pretest, revisar y enviar | Lo envía sin ayuda |
| T3 | Recorrer el caso: elegir decisiones y razones | Termina el caso y entiende que cada decisión tiene consecuencias |
| T4 | Leer el desenlace y el recorrido | Explica con sus palabras (o en LSM) una consecuencia |
| T5 | Postest, transferencia y comprensión causal | Las termina |
| T6 | Consultar el resumen | Identifica su resultado antes y después |
| T7 | Encontrar «Mis datos» y la ayuda | Los encuentra sin indicación |

### 5.3 Qué medir

| Medida | Meta |
|---|---|
| Tareas completadas sin ayuda | ≥ 85 % |
| Bloqueos de más de 2 minutos | 0 en T1 a T3 |
| Palabras o frases que la persona no entendió | Se anotan todas, con la vista donde aparecen |
| Avisos o errores que no notó | 0 |
| Satisfacción (escala visual de 1 a 5, con caritas) | ≥ 4 |
| Comentarios en la entrevista final (en LSM, interpretados) | Se registran textualmente |

### 5.4 Hoja de observación

| Participante | Tarea | Completó (sí / con ayuda / no) | Tiempo | Dónde dudó | Palabras difíciles | Notas |
|---|---|---|---|---|---|---|
| P1 | T1 | | | | | |

Cada problema se clasifica: **bloqueante** (impide terminar), **mayor** (termina con ayuda) o
**menor** (molestia). Los bloqueantes se corrigen antes de la demostración.

## 6. Fase 4 · Lista para la demostración

| # | Verificación | Estado |
|---|---|---|
| D-1 | Regresión de la fase 1 en verde (salvo las 2 intermitencias conocidas) | Hecho |
| D-2 | 0 violaciones WCAG 2.2 AA en local y en producción | Hecho |
| D-3 | Corrección A-1 fusionada a `dev` y desplegada (el servidor la toma en 2 min) | En este PR; se comprueba en producción tras fusionar |
| D-4 | `/design-system` y `/playground` dan 404 en producción | Hecho |
| D-5 | Salud de la API en producción | Hecho |
| D-6 | Ensayo completo en producción, sin cuenta, de la bienvenida al resumen, en laptop y celular | **Pendiente** (crea datos reales; usar «Mis datos» → borrar al final) |
| D-7 | Sin problemas bloqueantes en la fase 3 | **Pendiente** (depende de la sesión) |
| D-8 | Si la presentación usa video o audio propio, que tenga subtítulos e intérprete de LSM | Revisar el material de la presentación |
| D-9 | Plan B: el recorrido local con `MOCK_BACKEND=true` (`npm run dev`) por si falla la red | Comprobado (es el entorno de las pruebas e2e) |
| D-10 | Crédito de AWS suficiente el día de la demostración (~1 USD/día) | Revisar |

**Veredicto:** la aplicación **funciona y cumple WCAG 2.2 AA** en todo lo que se puede comprobar sin
personas. Queda **lista para la demostración** cuando se cierren D-3 y D-6. D-7 confirma la
experiencia real con personas sordas.

## 7. Recomendaciones (no bloquean la demostración)

1. Ofrecer un resumen en lenguaje sencillo del Aviso de Privacidad y de la introducción del caso: frases
   cortas, una idea por frase, glosario de términos técnicos.
2. Valorar un video en LSM con subtítulos para las instrucciones (criterio 1.2.6, nivel AAA).
3. Incorporar `a11y/audit.spec.ts` a la integración continua (tarea F5 del plan del proyecto), para
   que ninguna regresión de accesibilidad llegue a producción.
4. Estabilizar las 2 pruebas e2e intermitentes (también en F5).
