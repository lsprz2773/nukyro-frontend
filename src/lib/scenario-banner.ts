export const START_BANNER = "/images/activity-start.webp";

const BANNERS_BY_SCENARIO = new Map([
  ["DEMO-BECAS", "/images/case-scholarship.png"],
  ["DEMO-EQUIDAD", "/images/case-equity.webp"],
  ["DEMO-INCIDENTES", "/images/case-incidents.webp"],
  ["DEMO-LICENCIAS", "/images/case-licenses.webp"],
  ["DEMO-PORTAL-ACCESIBLE", "/images/case-accessibility.webp"],
]);

export function scenarioBanner(key?: string): string {
  return (key && BANNERS_BY_SCENARIO.get(key)) || START_BANNER;
}
