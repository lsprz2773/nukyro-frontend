# Inventario de componentes (progreso)

Fuente: página de Figma **"Componentes · Nukyro — Biblioteca central"** (nodo `19:2`). Los componentes se agrupan por categoría, como aparecen en Figma.

Valores de estado en código: **Terminado**, **En proceso**, **Pendiente**. Estado en Figma viene de las notas de la propia biblioteca.

En `dev` no hay componentes en `src/components`, solo la carpeta `playground`. Por eso todo el estado en código está en **Pendiente**.

## Resumen por categoría

| # | Categoría (Figma) | Componentes | Estado en Figma | Estado en código | Observaciones |
|---|-------------------|-------------|-----------------|------------------|---------------|
| 1 | Acciones / Botones | Button (Primary, Secondary, Decision × Default, Hover, Focus, Disabled) | Aprobado | Pendiente | 12 variantes. Son componentes principales. |
| 2 | Selección / Opciones de decisión | Decision Option (Default, Hover, Focus, Selected, Disabled) | Aprobado | Pendiente | Tarjeta completa con identificador y estado explícito. |
| 3 | Escenarios / Tarjeta | Scenario Card | Aprobado | Pendiente | Resumen del caso con acción para ver el contexto completo. |
| 4 | Evaluaciones / Preguntas y respuestas | Evaluation / Question, Control / Radio, Control / Checkbox | Aprobado | Pendiente | Para evaluación inicial y final. |
| 5 | Evaluaciones / Navegación | Navegación de preguntas / Default | Aprobado | Pendiente | Respeta las reglas del examen. |
| 6 | Formularios / Inputs | Text Field (Default, Focus, Error) | Aprobado | Pendiente | Para pre-test, examen y justificaciones. |
| 7 | Formularios / Controles adicionales | Form / Text Area, Form / Select, Form / Search | Aprobado | Pendiente | Campos con etiquetas y ayuda. |
| 8 | Progreso / Etapas | Progress / Segmented | Aprobado | Pendiente | No representa moralidad ni puntaje. Solo indica la ubicación en el flujo. |
| 9 | Resultados / Consecuencias | Consequences Panel | Aprobado | Pendiente | Explica resultados sin calificar al estudiante. |
| 10 | Resultados / Explicaciones | Result Summary, Explanation Accordion, Reference Item | Aprobado | Pendiente | Consecuencias y aprendizaje, sin juzgar. |
| 11 | Identidad / Nodi Message | Nodi Message | Pendiente de activo oficial | Pendiente | El personaje Nodi usa un marcador. Falta el asset animado oficial. |
| 12 | Notificaciones | Toast, Alert | Aprobado | Pendiente | Toast para confirmación, alert para riesgos y errores. |
| 13 | Estados de sistema | Confirmation Dialog, Empty State, Loading State, Tooltip | Aprobado | Pendiente | Errores, carga, contenido vacío y confirmación. |
| 14 | Navegación / Header | Navigation / Header | Aprobado | Pendiente | Cabecera, migas, pasos y pestañas. |
| 15 | Navegación / Breadcrumb | Breadcrumb / Default | Aprobado | Pendiente | Ubicación dentro del recorrido. |
| 16 | Navegación / Tabs | Tabs / Default | Aprobado | Pendiente | Alterna secciones de contenido. |
| 17 | Identidad / Degradados | Brand / Hero Gradient, Brand / Highlight Background | Aprobado con restricciones | Pendiente | Uso restringido a portada, fondo destacado y recurso oficial de Nodi. |
| 18 | Guías / Implementación | Reglas (no es componente) | — | — | Ver reglas abajo. |
| 19 | Guías / Componentes pendientes | Lista de componentes por validar (ver abajo) | Pendiente de validar | Pendiente | No son obligatorios por ahora. |

## Reglas de implementación (de Figma)

- Botones, opción de decisión, tarjeta de escenario, consecuencias, Nodi, notificaciones, input y progreso se consultan en "Componentes v1".
- Los estados visuales no reemplazan la validación de teclado, foco, contraste y lectores de pantalla.
- Los componentes específicos del examen deben ajustarse a los requerimientos definitivos.
- El degradado no se aplica automáticamente a botones ni al logotipo.
- Pendiente: reemplazar el marcador de Nodi por los activos animados oficiales.

## Componentes pendientes de validar (categoría 19)

- App Header, Breadcrumb, Step Navigation
- Question Card, Answer Option, Radio, Checkbox
- Result Summary, Explanation Accordion, Reference Item
- Confirmation Dialog, Empty State, Loading, Tooltip
- Icon Button, Text Area, Select

## Notas

- Usar los IDs de Figma para localizar cada componente. Si Figma cambia, actualizar la fila.
- Cuando un componente se implemente en `src/components`, cambiar su estado a **Terminado** y anotar la ruta del archivo en Observaciones.
