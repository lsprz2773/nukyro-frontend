# Inventario de componentes (progreso)

Fuente: página de Figma **"Componentes · Nukyro — Biblioteca central"** (nodo `19:2`).

Una fila por componente o variante, tal como aparece en Figma. Las guías y la lista de pendientes están al final.

Estado en código: **Terminado**, **En proceso**, **Pendiente**. Las vistas del rediseño usan su propia versión de varios componentes; se registra aquí la ruta del componente en código que los cubre. Los componentes que solo existen en las vistas están en la sección "Componentes de las vistas".

| # | Categoría (Figma) | Componente | Variante / estado | ID Figma | Estado en Figma | Estado en código | Ruta en código | Observaciones |
|---|-------------------|------------|-------------------|----------|-----------------|------------------|----------------|---------------|
| 1 | 01 · Acciones / Botones | Button | Primary · Default | 19:10 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante primary (escritorio) y gradient (móvil) de las vistas; colores de hover, foco y deshabilitado de esta biblioteca |
| 2 | 01 · Acciones / Botones | Button | Primary · Hover | 19:12 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante primary (escritorio) y gradient (móvil) de las vistas; colores de hover, foco y deshabilitado de esta biblioteca |
| 3 | 01 · Acciones / Botones | Button | Primary · Focus | 19:14 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante primary (escritorio) y gradient (móvil) de las vistas; colores de hover, foco y deshabilitado de esta biblioteca |
| 4 | 01 · Acciones / Botones | Button | Primary · Disabled | 19:16 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante primary (escritorio) y gradient (móvil) de las vistas; colores de hover, foco y deshabilitado de esta biblioteca |
| 5 | 01 · Acciones / Botones | Button | Secondary · Default | 19:18 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante outline (escritorio) y soft (móvil) de las vistas |
| 6 | 01 · Acciones / Botones | Button | Secondary · Hover | 19:20 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante outline (escritorio) y soft (móvil) de las vistas |
| 7 | 01 · Acciones / Botones | Button | Secondary · Focus | 19:22 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante outline (escritorio) y soft (móvil) de las vistas |
| 8 | 01 · Acciones / Botones | Button | Secondary · Disabled | 19:24 | Aprobado | En proceso | `src/components/ui/Button.tsx` | Variante outline (escritorio) y soft (móvil) de las vistas |
| 9 | 01 · Acciones / Botones | Button | Decision · Default | 19:26 | Aprobado | Pendiente |  |  |
| 10 | 01 · Acciones / Botones | Button | Decision · Hover | 19:28 | Aprobado | Pendiente |  |  |
| 11 | 01 · Acciones / Botones | Button | Decision · Focus | 19:30 | Aprobado | Pendiente |  |  |
| 12 | 01 · Acciones / Botones | Button | Decision · Disabled | 19:32 | Aprobado | Pendiente |  |  |
| 13 | 02 · Selección / Opciones de decisión | Decision Option | Default | 19:38 | Aprobado | En proceso | `src/features/case/DecisionOptions.tsx` | Opciones de decisión del simulador (escritorio y móvil) |
| 14 | 02 · Selección / Opciones de decisión | Decision Option | Hover | 19:44 | Aprobado | Pendiente |  |  |
| 15 | 02 · Selección / Opciones de decisión | Decision Option | Focus | 19:50 | Aprobado | Pendiente |  |  |
| 16 | 02 · Selección / Opciones de decisión | Decision Option | Selected | 19:56 | Aprobado | Pendiente |  |  |
| 17 | 02 · Selección / Opciones de decisión | Decision Option | Disabled | 19:62 | Aprobado | Pendiente |  |  |
| 18 | 03 · Escenarios / Tarjeta | Scenario Card | — | 19:72 | Aprobado | En proceso | `src/features/case/SimulatorView.tsx` | "Situación actual" en móvil |
| 19 | 04 · Evaluaciones / Preguntas y respuestas | Evaluation / Question | — | 25:28 | Aprobado | En proceso | `src/features/pretest` | Pregunta y opciones de la evaluación inicial (escritorio y móvil) |
| 20 | 04 · Evaluaciones / Preguntas y respuestas | Control / Radio | — | 25:32 | Aprobado | En proceso | `src/features/pretest` | Pregunta y opciones de la evaluación inicial (escritorio y móvil) |
| 21 | 04 · Evaluaciones / Preguntas y respuestas | Control / Checkbox | — | 25:35 | Aprobado | En proceso | `src/components/ui/Checkbox.tsx` | Variantes desktop (caja de 24 px) y mobile (glifos) de las vistas de registro, con input nativo |
| 22 | 05 · Evaluaciones / Navegación | Navegación de preguntas | Default | 25:41 | Aprobado | En proceso | `src/features/pretest/PretestDesktop.tsx` | Anterior / Siguiente pregunta / Revisar respuestas y puntos de avance |
| 23 | 06 · Formularios / Inputs | Text Field | Default | 19:105 | Aprobado | En proceso | `src/components/ui/TextField.tsx` | Variantes desktop y mobile de las vistas de acceso; foco con borde azul de 2 px y error con borde naranja y mensaje, como en esta biblioteca |
| 24 | 06 · Formularios / Inputs | Text Field | Focus | 19:109 | Aprobado | En proceso | `src/components/ui/TextField.tsx` | Variantes desktop y mobile de las vistas de acceso; foco con borde azul de 2 px y error con borde naranja y mensaje, como en esta biblioteca |
| 25 | 06 · Formularios / Inputs | Text Field | Error | 19:113 | Aprobado | En proceso | `src/components/ui/TextField.tsx` | Variantes desktop y mobile de las vistas de acceso; foco con borde azul de 2 px y error con borde naranja y mensaje, como en esta biblioteca |
| 26 | 07 · Formularios / Controles adicionales | Form / Text Area | — | 25:47 | Aprobado | En proceso | `src/features/case/JourneyView.tsx` | Reflexión opcional (escritorio y móvil) |
| 27 | 07 · Formularios / Controles adicionales | Form / Select | — | 25:50 | Aprobado | Pendiente |  |  |
| 28 | 07 · Formularios / Controles adicionales | Form / Search | — | 25:53 | Aprobado | Pendiente |  |  |
| 29 | 08 · Progreso / Etapas | Progress / Segmented | — | 19:121 | Aprobado | En proceso | `src/components/ui/StageProgress.tsx` | En las vistas: "Etapa N de 12" con barra (escritorio 200 × 6 px; móvil 13 px con degradado) |
| 30 | 09 · Resultados / Consecuencias | Consequences Panel | — | 19:80 | Aprobado | En proceso | `src/features/case/OutcomeView.tsx` | Resultado y efectos del caso |
| 31 | 10 · Resultados / Explicaciones y fundamentos | Result Summary | — | 25:59 | Aprobado | En proceso | `src/features/summary/SummaryView.tsx`, `src/features/summary/content.ts` | En las vistas: el Resumen con los resultados reales de `GET /summary` (puntajes, cambio observado, transferencia, comprensión causal, decisiones y consecuencias con sus causas) |
| 32 | 10 · Resultados / Explicaciones y fundamentos | Explanation Accordion | — | 25:62 | Aprobado | Pendiente |  |  |
| 33 | 10 · Resultados / Explicaciones y fundamentos | Reference Item | — | 25:65 | Aprobado | En proceso | `src/features/instructions/NoticeDetail.tsx` | Apartados del aviso completo |
| 34 | 11 · Identidad / Nodi Message | Nodi Message | Awaiting official asset | 19:88 | Pendiente de activo oficial | En proceso | `src/components/nukyo/NukyoAvatar.tsx`, `src/components/nukyo/NukyoTip.tsx` | Se usa el personaje Nukyo (`src/lib/nukyo`). El estado sale de lo que responde el backend con `src/lib/nukyo-state.ts` (sin campo propio en la API). Conectado en todas las vistas: Bienvenida, Instrucciones, Pretest, Introducción, Simulador (según el tipo de nodo), Desenlace, Recorrido, Postest, Transferencia, Comprensión causal y Resumen (`nukyoForSummary`: guiño con resultados, exclamación con evaluaciones pendientes) |
| 35 | 12 · Notificaciones / Toast y Alert | Toast | — | 19:96 | Aprobado | Pendiente |  |  |
| 36 | 12 · Notificaciones / Toast y Alert | Alert | — | 19:99 | Aprobado | Pendiente |  |  |
| 37 | 13 · Estados de sistema / Diálogos y carga | Confirmation Dialog | — | 25:71 | Aprobado | En proceso | `src/components/ui/Modal.tsx`, `src/features/welcome/NewSessionDialog.tsx`, `src/features/summary/SurveyDialog.tsx` | Ventana de las vistas (escritorio y móvil) con foco atrapado, Esc y velo para cerrar |
| 38 | 13 · Estados de sistema / Diálogos y carga | Empty State | — | 25:74 | Aprobado | Pendiente |  |  |
| 39 | 13 · Estados de sistema / Diálogos y carga | Loading State | — | 25:77 | Aprobado | Pendiente |  |  |
| 40 | 13 · Estados de sistema / Diálogos y carga | Tooltip | — | 25:80 | Aprobado | Pendiente |  |  |
| 41 | 14 · Navegación / Header | Navigation / Header | — | 25:10 | Aprobado | En proceso | `src/components/layout/AppRail.tsx`, `src/components/layout/NavigationTag.tsx` | En las vistas: riel lateral (escritorio) y Navigation tag (móvil) |
| 42 | 15 · Navegación / Breadcrumb | Breadcrumb | Default | 25:16 | Aprobado | Pendiente |  |  |
| 43 | 16 · Navegación / Tabs | Tabs | Default | 25:22 | Aprobado | Pendiente |  |  |
| 44 | 17 · Identidad / Degradados | Brand / Hero Gradient | — | 25:86 | Aprobado con restricciones | Terminado | `src/app/globals.css` (`bg-brand-gradient`, `text-brand-gradient`) | Solo portada, fondo destacado o recurso oficial de Nodi. En móvil se usa en el botón principal y en títulos, como en Figma |
| 45 | 17 · Identidad / Degradados | Brand / Highlight Background | — | 25:89 | Aprobado con restricciones | Pendiente |  | Solo portada, fondo destacado o recurso oficial de Nodi |

## Componentes de las vistas

Componentes que aparecen en las vistas de "Vistas · Rediseño C2" y "Vistas · Móvil" sin un equivalente directo en la biblioteca. Se crean al construir la primera vista que los usa.

| # | Componente (nombre en Figma) | Plataforma | Estado en código | Ruta en código | Observaciones |
|---|------------------------------|------------|------------------|----------------|---------------|
| 1 | NavBar · Riel lateral | Escritorio | Terminado | `src/components/layout/AppRail.tsx` | Ítems configurables (Inicio, Caso, Contexto, Progreso, Ayuda) y activo por vista |
| 2 | Encabezado de página | Escritorio | Terminado | `src/components/layout/DesktopFrame.tsx` | Antetítulo, título y contenido a la derecha |
| 3 | Navigation tag | Móvil | Terminado | `src/components/layout/NavigationTag.tsx` | Texto de la derecha configurable por vista |
| 4 | Layout móvil · Contenido | Móvil | Terminado | `src/components/layout/MobileFrame.tsx` | Fondo degradado lila, 16 px de margen y separación |
| 5 | Banner de etapa + Nukyo | Escritorio | Terminado | `src/components/ui/StageBanner.tsx` | Imagen por etapa y Nukyo encima del borde inferior |
| 6 | Nukyo · Área para animación | Escritorio | Terminado | `src/components/nukyo/NukyoAvatar.tsx` | Usa `<Nukyo />` con `useNukyoMotion`: idle en bucle que sigue el puntero; las reacciones vuelven a idle |
| 7 | Burbuja de Nukyo · consejo | Escritorio | Terminado | `src/components/ui/TipBubble.tsx` |  |
| 8 | Consejo de Nukyo | Móvil | Terminado | `src/components/nukyo/NukyoTip.tsx` | Usa `<Nukyo />` con `useNukyoMotion`, igual que el avatar de escritorio |
| 9 | Acción principal · degradado | Móvil | Terminado | `src/components/ui/Button.tsx` (`variant="gradient"`) |  |
| 10 | Íconos de línea (icon/*) | Ambas | Terminado | `src/components/icons/Icon.tsx` | Exportados de Figma a `assets/icons`; `node scripts/generate-icons.mjs` los convierte |
| 11 | Tarjeta centrada | Escritorio | Terminado | `src/components/layout/ViewCard.tsx` (`ViewCard`) | 15 % más ancha que en Figma a pedido de Luis: 1056 px (Figma 920) y 736 px en acceso (Figma 640) |
| 12 | Tarjeta móvil (borde lila) | Móvil | Terminado | `src/components/layout/ViewCard.tsx` (`MobileCard`) |  |
| 13 | Cabecera móvil (antetítulo, título y subtítulo) | Móvil | Terminado | `src/components/layout/ViewCard.tsx` (`MobileHeading`) | Palabra con degradado con `Highlight` |
| 14 | Palabra con degradado de marca | Móvil | Terminado | `src/components/ui/Highlight.tsx` | El degradado abarca todo el título, como en Figma |
| 15 | Enlace · texto con ícono | Escritorio | Terminado | `src/components/ui/TextLink.tsx` | "Aviso de privacidad", "Volver al inicio", "Crear cuenta" |
| 16 | Entrada · correo y contraseña | Ambas | Terminado | `src/components/ui/TextField.tsx` | Con control "Mostrar contraseña" en móvil |
| 17 | Imagen de la etapa · marcador | Escritorio | Terminado | `src/components/ui/StageBanner.tsx` | Fondo lila con ícono cuando la etapa no tiene imagen. El círculo de Nukyo mide 128 px (Figma 100) a pedido de Luis, centrado en el borde inferior de la imagen |
| 18 | Botón secundario · borde azul | Escritorio | Terminado | `src/components/ui/Button.tsx` (`variant="outline"`) |  |
| 19 | Botón secundario · lila | Móvil | Terminado | `src/components/ui/Button.tsx` (`variant="soft"`) |  |
| 20 | Casilla · aviso de privacidad | Ambas | Terminado | `src/components/ui/Checkbox.tsx` | Sin marcar y marcada. Ya no está en el registro. En Instrucciones se usa para las tres aceptaciones del backend (18 años o más, Aviso y Términos), en `src/features/instructions/AcceptanceBoxes.tsx` |
| 21 | Tarjeta de acceso (login y registro) | Ambas | Terminado | `src/features/access/AccessLayout.tsx` | Estructura compartida por las vistas de acceso |
| 22 | Tarjeta · actividad (Analizar, Decidir, Revisar) | Ambas | Terminado | `src/features/welcome/WelcomeView.tsx` | Escritorio: tarjeta gris con ícono; móvil: fila con ícono en caja lila |
| 23 | Acciones de sesión (bloque por estado) | Ambas | Terminado | `src/features/welcome/WelcomeView.tsx` | Sin sesión, en curso, terminada, comprobando y error |
| 24 | Aviso de error (rojo) | Escritorio | Terminado | `src/features/welcome/WelcomeView.tsx` | Fondo #FDECEE, texto #6B1420, ícono #B42335 |
| 25 | Ventana emergente (velo + ventana) | Ambas | Terminado | `src/components/ui/Modal.tsx` | Escritorio: velo rgba(20,20,40,0.45), ventana 560 px; móvil: velo #202038 al 38 %, ventana con cerrar. Mientras está abierta, la página de fondo queda `inert`. Entra con fundido y escala de 0.96 (paneles: 24 px desde su lado, 250 ms) y sale en 150 ms; con "Reducidas" solo fundido |
| 26 | Progreso de etapa (encabezado) | Ambas | Terminado | `src/components/ui/StageProgress.tsx` | Accesible como `progressbar` |
| 27 | Tarjeta · paso numerado / dato | Escritorio | Terminado | `src/features/instructions/InstructionsView.tsx` | "El recorrido, en breve" e "Información sobre tus datos" |
| 28 | Etiqueta · Contenido ilustrativo | Ambas | Terminado | `src/features/instructions/InstructionsView.tsx` | Escritorio: fondo #FFF4DC, texto #8A5A00; móvil: píldora lila |
| 29 | Panel lateral (velo + panel derecho) | Escritorio | Terminado | `src/components/ui/Modal.tsx` (`variant="drawer"`) | Velo rgba(20,20,40,0.35), panel de 520 px |
| 30 | Apartado del aviso (Reference Item) | Ambas | Terminado | `src/features/instructions/NoticeDetail.tsx` | Escritorio: tarjeta gris; móvil: título y texto |
| 31 | Opción de respuesta (letra + radio) | Ambas | Terminado | `src/features/pretest/PretestDesktop.tsx`, `PretestMobile.tsx` | Radio nativo; escritorio con letra y check, móvil con ◯ / ◉. Hover con fondo `page` también en móvil (opciones, filas de situaciones y números de avance) |
| 32 | Avance de preguntas (puntos) | Escritorio | Terminado | `src/features/pretest/PretestDesktop.tsx` | Actual: píldora azul ancha; respondida: punto lleno; pendiente: aro (#8680C0). Forma además de color (WCAG 1.4.1) |
| 33 | Aviso con ícono (info, éxito, advertencia, error) | Escritorio | Terminado | `src/components/ui/Notice.tsx` | Éxito: #E8F6EE / #174D33 / ícono #1F7A4D; advertencia: #FFF4DC / #4D3300 / ícono #8A5A00. El título es opcional |
| 34 | Tarjeta · ícono, título y texto (fila de 3) | Escritorio | Terminado | `src/components/ui/FeatureCard.tsx` | Introducción, desenlace y recorrido |
| 35 | Marco del caso (riel con Contexto, foto móvil estirada) | Ambas | Terminado | `src/features/case/CaseLayout.tsx` | Migas "Simulador / Caso de becas" en móvil |
| 36 | Marco de cierre (riel con Progreso activo) | Ambas | Terminado | `src/features/closing/ClosingLayout.tsx` | Postest, transferencia y resumen; "Contexto" abre el panel "Contexto del caso", igual que en las vistas del caso |
| 37 | Tu avance · preguntas numeradas | Ambas | Terminado | `src/features/posttest/PosttestView.tsx` (`ProgressNumbers`) | Tres números alrededor de la pregunta actual y "…"; escritorio en píldoras (la actual con borde azul, WCAG 1.4.1), móvil en botones de 54 × 48 px |
| 38 | Situaciones · pestañas y lista con estado | Ambas | Terminado | `src/features/transfer/TransferView.tsx` | Escritorio: pestañas con ícono (ojo, reloj, check #1F7A4D); móvil: filas con ● / ✓ / ○ y leyenda |
| 39 | Etiqueta de estado (ícono + texto) | Escritorio | Terminado | `src/components/ui/StatusBadge.tsx` | Tonos éxito (#E8F6EE / #1F7A4D), advertencia (#FFF4DC / #8A5A00) e info (tint / brand-blue) |
| 40 | Tarjeta de resultado (ícono, título, etiqueta y enlace) | Escritorio | Terminado | `src/features/summary/SummaryView.tsx` (`ResultCard`) | Puntajes en cajas `page`; enlaces con flecha al final (`TextLink iconPosition="end"`) |
| 41 | Encuesta de utilidad (voluntaria) | Ambas | Terminado | `src/features/summary/SummaryView.tsx` | Escritorio: franja `tint` con estrella, "Omitir" y botón pequeño; móvil: tarjeta con píldora "Voluntaria". Solo aparece si el backend la ofrece; "Responder encuesta" abre `SurveyDialog` y, al enviarla, la reemplaza un aviso de agradecimiento |
| 42 | Acceso de consulta (Reference Item con chevron) | Móvil | Terminado | `src/features/summary/SummaryView.tsx` (`AccessLink`) | Enlace a desenlace y recorrido |
| 43 | Saltar al contenido | Ambas | Terminado | `src/components/layout/SkipLink.tsx` | Primer control de cada vista, visible al recibir foco (WCAG 2.4.1); lleva a `#contenido` o `#contenido-movil` |
| 44 | Título de paso con foco | Ambas | Terminado | `src/lib/useFocusStepTitle.ts` | Al cambiar de pregunta, situación o pantalla del pretest, el foco va al título visible (WCAG 2.4.3) |
| 45 | Menú de usuario (riel) | Escritorio | Terminado | `src/components/layout/UserMenu.tsx` | Botón con `aria-expanded` que abre "Tu cuenta": iniciar sesión, crear cuenta y Animaciones. Esc o clic fuera lo cierran. Al abrirse pide la cuenta a `/api/session` (nunca recibe el token); con cuenta muestra el correo y "Cerrar sesión" (Server Action `signOut`, `SignOutButton.tsx`) |
| 46 | Ajuste de animaciones | Ambas | Terminado | `src/components/settings/MotionSetting.tsx` | Grupo de radios: Según el sistema, Reducidas, Sin animaciones |
| 47 | Menú móvil | Móvil | Terminado | `src/components/layout/MobileMenu.tsx` | Botón a la derecha de la barra oscura (Figma no lo tiene): ventana con Inicio, Caso, Progreso, Ayuda, cuenta y Animaciones. "Nukyro" ya no ocupa 120 px fijos y las migas se alinean a la derecha; en 390 px caben en una línea y debajo de eso se parten (revisado en 320 px y con espaciado de texto ampliado, WCAG 1.4.10 y 1.4.12) La cuenta sale de `/api/session` y, con cuenta, muestra "Cerrar sesión" |
| 48 | Transición de paso | Ambas | Terminado | `src/components/ui/StepTransition.tsx` | Pretest, postest y transferencia: el contenido nuevo entra con fundido y 8 px desde el lado del avance (200 ms); con "Reducidas" solo fundido |
| 49 | Estados de Nukyo por acción | Ambas | Terminado | Vistas de bienvenida, pretest, simulador, transferencia y resumen | Nukyo descansa en idle, en bucle y siguiendo el puntero con la mirada; los estados de espera (`thinking`) duran lo que dura la acción y las reacciones (opción elegida, aviso, error, paso terminado) se ven 2,4 s y vuelven a idle (`src/components/nukyo/useNukyoMotion.ts`). Con "Reducidas" o "Sin animaciones" muestra la pose quieta: esa preferencia del menú es la forma de pausar el bucle (WCAG 2.2.2) |
| 50 | Ventana de encuesta de utilidad | Ambas | Terminado | `src/features/summary/SurveyDialog.tsx` | Sin frame en Figma: `Modal` (640 px en escritorio, 358 px en móvil), nota del backend en caja `tint`, enlace al aviso de privacidad de la app y botones `outline` y `primary` (sin degradado, también en móvil) |
| 51 | Escala de 1 a 5 | Ambas | Terminado | `src/features/summary/SurveyDialog.tsx` (`Scale`) | Grupo de radios accesible: cinco casillas de 44 px de alto (borde `line`; elegida en `brand-blue`), "Nada" y "Mucho" bajo los extremos y la píldora "Obligatoria" en la pregunta requerida |
| 52 | Tarjeta de derecho (Mis datos) | Ambas | Terminado | `src/features/my-data/MyDataView.tsx` (`Section`) | Borde `line` y ícono azul; la de borrar usa borde y botón en rojo (#b42335) |
| 53 | Ventana de confirmación irreversible | Ambas | Terminado | `src/features/my-data/MyDataView.tsx` (`ConfirmDialog`) | `Modal` de 560 px (358 px en móvil) con "Cancelar" (`outline`) y la acción principal sin degradado; la de borrar en rojo |

## Componentes pendientes de validar

Figma los lista en la categoría 19 sin ID propio. Se agregan aquí para seguimiento.

| # | Componente | Estado en Figma | Estado en código | Ruta en código | Observaciones |
|---|------------|-----------------|------------------|----------------|---------------|
| 1 | App Header | Pendiente de validar | Pendiente |  |  |
| 2 | Breadcrumb | Pendiente de validar | Pendiente |  |  |
| 3 | Step Navigation | Pendiente de validar | Pendiente |  |  |
| 4 | Question Card | Pendiente de validar | Pendiente |  |  |
| 5 | Answer Option | Pendiente de validar | Pendiente |  |  |
| 6 | Radio | Pendiente de validar | Pendiente |  |  |
| 7 | Checkbox | Pendiente de validar | Pendiente |  |  |
| 8 | Result Summary | Pendiente de validar | Pendiente |  |  |
| 9 | Explanation Accordion | Pendiente de validar | Pendiente |  |  |
| 10 | Reference Item | Pendiente de validar | Pendiente |  |  |
| 11 | Confirmation Dialog | Pendiente de validar | Pendiente |  |  |
| 12 | Empty State | Pendiente de validar | Pendiente |  |  |
| 13 | Loading | Pendiente de validar | Pendiente |  |  |
| 14 | Tooltip | Pendiente de validar | Pendiente |  |  |
| 15 | Icon Button | Pendiente de validar | Pendiente |  |  |
| 16 | Text Area | Pendiente de validar | Pendiente |  |  |
| 17 | Select | Pendiente de validar | Pendiente |  |  |

## Reglas de implementación (de Figma)

- Botones, opción de decisión, tarjeta de escenario, consecuencias, Nodi, notificaciones, input y progreso se consultan en "Componentes v1".
- Los estados visuales no reemplazan la validación de teclado, foco, contraste y lectores de pantalla.
- Los componentes específicos del examen deben ajustarse a los requerimientos definitivos.
- El degradado no se aplica automáticamente a botones ni al logotipo.
- Pendiente: reemplazar el marcador de Nodi por los activos animados oficiales.

Total de filas con ID: 45

## Componentes sin diseño en Figma (conexión con el backend)

| # | Componente | Plataforma | Estado | Archivo | Observaciones |
|---|------------|------------|--------|---------|---------------|
| 1 | Casillas de aceptación | Ambas | Terminado | `src/features/instructions/AcceptanceBoxes.tsx` | Las tres aceptaciones que pide el backend antes de cualquier sesión, con el `Checkbox` del registro |
| 2 | Estado de página (cargando y error) | Ambas | Terminado | `src/components/feedback/PageStatus.tsx`, `src/app/error.tsx` | Tarjeta con Nukyo mientras una vista lee el backend (`thinking`) o cuando no pudo cargar (`alert`), con "Reintentar" y "Volver al inicio" |
| 3 | Razones de la decisión | Ambas | Terminado | `src/features/case/ReasonChoices.tsx` | Justificación con las razones que manda el backend, como casillas (sin texto libre); al menos una para confirmar |
| 4 | Paso del caso (información o evento) | Ambas | Terminado | `src/features/case/CaseStepView.tsx` | Nodos `info` y `event` del simulador con "Continuar"; reutiliza el diseño del simulador |
| 5 | Alternativas de evaluación | Ambas | Terminado | `src/features/assessments/EvaluationOptions.tsx` | Alternativas del postest compartidas por postest, transferencia (en lugar del texto libre) y comprensión causal |
