/**
 * Copy of "Mis datos" (no Figma frame: built with the components of the other views). The rules
 * come from the backend: the download and the erasure are for participants without an account,
 * and the opposition to the statistics is for everyone and cannot be undone.
 */

/** Where the erasure ends: the welcome view, with a notice. */
export const DATA_ERASED_QUERY = "data-erased";
export const DATA_ERASED_PATH = `/?notice=${DATA_ERASED_QUERY}`;
export const DATA_ERASED_NOTICE =
  "Borramos tus datos y la sesión de este navegador. Si vuelves a participar, empezarás desde cero.";

/** Route Handler of the download (`GET /participants/me/data` through the BFF). */
export const MY_DATA_DOWNLOAD = "/api/my-data";

export const INTRO =
  "Aquí ejerces tus derechos sobre los datos que Nukyro guarda de tu participación: descargarlos, oponerte a su uso estadístico y borrarlos.";

export const ACCOUNT_NOTE =
  "Con cuenta, la descarga y el borrado de tus datos se solicitan al responsable del aviso de privacidad.";

export const DOWNLOAD = {
  title: "Descargar mis datos",
  text: "Obtén un archivo JSON con tus aceptaciones, sesiones, decisiones y respuestas.",
  action: "Descargar mis datos",
  busy: "Preparando el archivo…",
  done: "Listo: el archivo nukyro-data.json se descargó.",
};

export const OPPOSITION = {
  title: "Uso estadístico",
  text: "Puedes pedir que tus datos no se usen en las estadísticas agregadas del proyecto. No se puede deshacer y ya no se te ofrecerá la encuesta de utilidad.",
  action: "Oponerme al uso estadístico",
  opposed: "Te opusiste al uso estadístico: tus datos ya no se usan en las estadísticas.",
  dialogTitle: "¿Oponerte al uso estadístico?",
  dialogText:
    "Tus datos dejarán de usarse en las estadísticas agregadas del proyecto. Puedes seguir usando Nukyro, pero esta decisión no se puede deshacer.",
  confirm: "Sí, oponerme",
  busy: "Guardando…",
};

export const ERASE = {
  title: "Borrar mis datos",
  text: "Se borran tu participante, tus sesiones, tus respuestas y tus aceptaciones guardadas desde este navegador.",
  action: "Borrar mis datos",
  dialogTitle: "¿Borrar todos tus datos?",
  dialogText:
    "Se borrarán de forma permanente tu participante, tus sesiones, decisiones, respuestas y aceptaciones. Este navegador dejará de reanudar tu avance. Esta acción no se puede deshacer.",
  dialogHint: "Si quieres conservar una copia, descarga tus datos antes de borrarlos.",
  confirm: "Borrar definitivamente",
  busy: "Borrando…",
};

export const ERRORS = {
  account: "Con cuenta, esta acción se solicita al responsable del aviso de privacidad.",
  session_expired: "Tu sesión ya no es válida. Vuelve a entrar para gestionar tus datos.",
  unavailable: "No pudimos conectar con el servidor. Inténtalo de nuevo en unos minutos.",
} as const;
