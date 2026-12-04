# Marca: fundamentos visuales

Fuente: página de Figma **"Foundations"** (nodo `28:16`), versión inicial de octubre de 2026. Los valores de marca vienen del Manual de identidad de EthicaCode (págs. 8–10). Lo que Figma marca como **propuesta** no es oficial todavía.

## Colores de marca (primitivos)

| Nombre | Token Figma | Hex |
|--------|-------------|-----|
| Azul vivo | `blue/vivid` | `#4737FF` |
| Azul profundo | `blue/deep` | `#202038` |
| Naranja vivo | `orange/vivid` | `#F75D03` |
| Azul pálido | `blue/pale` | `#D1CDFF` |
| Gris piedra | `gray/stone` | `#5E5E6A` |
| Blanco papel | `white` | `#FFFFFF` |

## Colores semánticos (propuesta)

Alias hacia los colores de marca. Hay que validarlos en las pantallas.

| Rol | Token |
|-----|-------|
| Fondo de página | `background/page` |
| Superficie | `background/surface` |
| Texto principal | `text/primary` |
| Texto secundario | `text/secondary` |
| Acción principal | `action/primary` |
| Acción de decisión | `action/decision` |
| Texto de decisión | `action/decision-text` |

## Degradados de marca

Uso restringido a portada, fondo destacado y al recurso oficial de Nodi. El logotipo permanece plano.

| Token | Valor |
|-------|-------|
| `gradient/brand/primary` | `#101018` → `#3529BF` → `#4737FF` → `#ACA5FF` |
| `gradient/brand/nodi` | `#3529BF` → `#4737FF` → `#ACA5FF` |

No aplicar el degradado a botones ni al logotipo sin aprobación. Validar el contraste del texto sobre el degradado.

## Tipografía

| Estilo | Fuente | Tamaño |
|--------|--------|--------|
| Heading/H1 | Space Grotesk Bold | 32 px |
| Heading/H2 | Space Grotesk Bold | 22 px |
| Body/Default | Inter Regular | 16 px |
| Body/Secondary | Inter Regular | 14 px |
| Code/Default | JetBrains Mono Regular | 14 px |

Space Grotesk se usa para títulos, Inter para lectura y JetBrains Mono para datos.

## Espaciado (propuesta)

Escala base de 4 px: `4`, `8`, `12`, `16`, `24`, `32`, `48`.

## Radios (propuesta)

| Token | Valor |
|-------|-------|
| `none` | 0 px |
| `sm` | 4 px |
| `md` | 8 px |
| `lg` | 12 px |
| `xl` | 16 px |
| `full` | 9999 px |

## Reglas

- Naranja: reservado para acciones de elegir. Sobre naranja, el texto va en azul profundo, no en blanco.
- El color no comunica por sí solo. Errores, selección y confirmación deben llevar texto o símbolos.
- Texto normal (WCAG AA): contraste mínimo 4.5:1. Texto grande: mínimo 3:1.
- Pendiente de definir: tamaños de controles, grid responsivo, iconografía de UI, estados y foco visible.
- Las propuestas de espaciado, radios y semántica no sustituyen las reglas de marca.
- Nodi: solo usar el SVG o la animación oficial. El marcador actual no es el personaje final.

## Estado en código

Tokens en `src/app/globals.css` (Tailwind v4, `@theme`). Se pueden ver en `/design-system` con `NUKYRO_PREVIEW_ENABLED=true`.

| Fundamento | Estado | Dónde | Observaciones |
|------------|--------|-------|---------------|
| Colores de marca (primitivos) | Terminado | `--color-brand-*` | `brand-blue`, `brand-deep`, `brand-orange`, `brand-pale`, `brand-stone` |
| Paleta de las vistas | Terminado | `--color-ink`, `indigo`, `lilac`, `rail-*`, `body`, `page`, `line`, `tint`, `halo`, `soft`, `placeholder`, `field`, `icon-muted`, `disabled` | Valores tomados de las vistas del rediseño, no están en "Foundations" |
| Colores semánticos | Pendiente | | Siguen como propuesta en Figma |
| Degradados de marca | Terminado | `bg-brand-gradient`, `text-brand-gradient`, `gradient-text-host` + `Highlight`, `text-nodi-gradient`, `bg-mobile-page` | En los títulos móviles el degradado abarca todo el título y solo se ve en la palabra resaltada |
| Tipografía | Terminado | `next/font/google` en `src/app/layout.tsx` | `font-display` (Space Grotesk), `font-sans` (Inter, por defecto), `font-mono` (JetBrains Mono) |
| Interlineado | Terminado | `--text-*--line-height: normal` y `line-height: normal` en `html` (`src/app/globals.css`) | Figma usa el interlineado propio de la fuente salvo que indique un valor; los textos con valor explícito usan `leading-*`. Antes las vistas de escritorio quedaban de 10 a 60 px más altas |
| Espaciado | Terminado | Escala de Tailwind (4 px) | Los valores de las vistas que salen de la escala se usan tal cual |
| Radios | Terminado | Escala de Tailwind | `rounded-lg` 8, `rounded-xl` 12, `rounded-2xl` 16, `rounded-3xl` 24 |
| Colores de estado | En proceso | Error: fondo `#FDECEE`, texto `#6B1420`, ícono `#B42335`; botón ocupado `#E4E2F0` | Tomados de Bienvenida · Error de comprobación y Comprobando sesión |
| Colores de éxito | Terminado | Fondo `#E8F6EE`, texto `#174D33`, ícono y etiqueta `#1F7A4D` | Evaluación inicial enviada y revisión; estado "Respondida" de las situaciones de transferencia y ventana "¿Finalizar la evaluación?" |
| Etiquetas de prototipo | Terminado | Fondo `#FFF4DC`, texto `#8A5A00` | "Contenido ilustrativo" y "PROTOTIPO" en Instrucciones |
| Colores de advertencia | Terminado | Fondo `#FFF4DC`, texto `#4D3300`, ícono y etiqueta `#8A5A00` | Ventana "Tienes situaciones pendientes" de la transferencia y avisos de evaluaciones pendientes del resumen |
| Texto sobre lila | Terminado | Azul de texto `indigo` #3529BF (6.3:1) y gris → `brand-deep` sobre `brand-pale` | El azul #4737FF (4.26:1) y el gris #5E5E6A (4.23:1) no alcanzan 4.5:1 sobre #D1CDFF (WCAG 1.4.3); los íconos siguen en azul (3:1 basta) |
| Borde de campos móviles | Terminado | `--color-field-mobile` #8680C0 (3.6:1) | Figma usa #D1CDFF (1.5:1); WCAG 1.4.11 pide 3:1 para el borde de un campo. Las opciones de respuesta conservan su borde lila porque el radio ◯ ya las identifica |
| Animaciones | Terminado | `--ease-soft` cubic-bezier(0.2, 0, 0, 1); duraciones 150, 200 y 400 ms; variantes `motion-ok:` (movimiento) y `motion-fade:` (fundidos); `data-motion` en `<html>` | Preferencia de la persona (sistema, reducidas, sin animaciones) en `src/lib/motion.ts`; con "Sin animaciones" toda transición termina al instante. Nukyo descansa en idle, en bucle y siguiendo el puntero con la mirada; los estados de espera (`thinking`) duran lo que dura la acción y las reacciones (opción elegida, aviso, error, paso terminado) se ven 2,4 s y vuelven a idle (`src/components/nukyo/useNukyoMotion.ts`). Con "Reducidas" o "Sin animaciones" muestra la pose quieta: esa preferencia del menú es la forma de pausar el bucle (WCAG 2.2.2). Animaciones: `animate-enter`/`animate-leave` (ventanas, pasos, avisos, errores, desplegables), `animate-grow` (barras de progreso), `animate-pop` (check de la opción elegida), escala 0.98 al presionar un botón y fundido de 200 ms entre páginas (`<ViewTransition>` de React en `src/app/layout.tsx`) |
| Iconografía de las vistas | Terminado | `assets/icons/*.svg` → `src/components/icons/icon-data.ts` (`node scripts/generate-icons.mjs`) | Íconos exportados de Figma con trazo `currentColor`; incluye `star` de la encuesta de utilidad |
| Barra de progreso | Terminado | Pista `#E6E3FA` (escritorio) o `brand-pale` (móvil), relleno `brand-blue` o degradado | Postest móvil: pista `brand-pale` de 12 px con relleno degradado según la pregunta |
| Puntajes del resumen | Terminado | Escritorio: caja `page` con etiqueta 13 px `brand-stone` y valor Space Grotesk 22 px; móvil: caja `brand-pale` con valor de 24 px | "Sin resultado" usa el mismo estilo que el puntaje |
| Foco visible | En proceso | Botones y navegación | Anillo de 3 px `brand-deep` según el componente Button (Focus) |
