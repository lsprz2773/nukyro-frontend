/**
 * Auditoría automática de accesibilidad WCAG 2.2 nivel AA (plan de pruebas, fase 2).
 *
 * Por cada vista y estado, en escritorio y móvil:
 *  - axe-core con las reglas wcag2a, wcag2aa, wcag21a, wcag21aa y wcag22aa;
 *  - 1.4.10 Reflow: sin desplazamiento horizontal a 320 px de ancho;
 *  - 1.4.4 Cambio de tamaño del texto: sin desplazamiento horizontal con el texto al 200 %;
 *  - 1.4.12 Espaciado del texto: el texto no se recorta con el espaciado de WCAG;
 *  - 2.4.7 Foco visible: cada control que recibe el foco con Tab cambia de aspecto;
 *  - sin audio ni video (personas sordas: nada debe depender del sonido).
 *
 * Escribe los hallazgos en a11y/results/<proyecto>.json. No falla por hallazgos: el informe se revisa
 * a mano y cada hallazgo se clasifica en el plan.
 *
 * Ejecutar: AXE_PATH=<ruta a axe.min.js> npx playwright test -c playwright.a11y.config.ts
 */
import fs from "node:fs";
import path from "node:path";

import { test } from "../e2e/fixtures";

const AXE_PATH = process.env.AXE_PATH ?? require.resolve("axe-core/axe.min.js");

const VIEWS = [
  "/",
  "/?state=in-progress",
  "/?state=finished",
  "/?state=error",
  "/?state=confirm-new",
  "/instructions",
  "/instructions?state=notice",
  "/pretest",
  "/pretest?state=review",
  "/pretest?state=error",
  "/case",
  "/case/simulator",
  "/case/simulator?state=confirm",
  "/case/outcome",
  "/case/journey",
  "/posttest",
  "/transfer",
  "/causal",
  "/summary",
  "/summary?state=available",
  "/summary?state=pending",
  "/my-data",
];

const PUBLIC_VIEWS = ["/login", "/register", "/register/confirm", "/forgot-password"];

interface Finding {
  url: string;
  finalUrl: string;
  check: string;
  id: string;
  impact: string | null;
  help: string;
  nodes: string[];
}

const findings: Finding[] = [];

async function audit(page: import("@playwright/test").Page, url: string) {
  await page.goto(url);
  await page.waitForLoadState("networkidle");
  const finalUrl = new URL(page.url()).pathname + new URL(page.url()).search;
  const push = (f: Omit<Finding, "url" | "finalUrl">) => findings.push({ url, finalUrl, ...f });

  // axe-core
  await page.addScriptTag({ path: AXE_PATH });
  const result = await page.evaluate(async () => {
    // @ts-expect-error axe is injected
    return await window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"] },
      resultTypes: ["violations", "incomplete"],
    });
  });
  for (const v of result.violations)
    push({
      check: "axe",
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 6).map((n: { target: string[]; failureSummary: string }) =>
        `${n.target.join(" ")} :: ${n.failureSummary?.split("\n").slice(0, 3).join(" | ")}`,
      ),
    });
  for (const v of result.incomplete)
    if (v.id === "color-contrast")
      push({
        check: "axe-review",
        id: v.id,
        impact: v.impact,
        help: `${v.help} (revisar a mano: fondo con imagen o degradado)`,
        nodes: v.nodes.slice(0, 4).map((n: { target: string[] }) => n.target.join(" ")),
      });

  // Audio y video
  const media = await page.evaluate(() =>
    Array.from(document.querySelectorAll("audio, video, iframe")).map((e) => e.outerHTML.slice(0, 120)),
  );
  if (media.length)
    push({ check: "media", id: "media-present", impact: "serious", help: "Hay audio o video: necesita subtítulos (1.2.2)", nodes: media });

  // 2.4.7 Foco visible
  const noFocus: string[] = [];
  await page.locator("body").click({ position: { x: 1, y: 1 } }).catch(() => {});
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null;
      if (!el || el === document.body) return null;
      const s = getComputedStyle(el);
      const visible = el.getClientRects().length > 0;
      const hasRing =
        (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) ||
        (s.boxShadow && s.boxShadow !== "none");
      const label = (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 40);
      return { visible, hasRing, label: `${el.tagName.toLowerCase()} «${label}»` };
    });
    if (!info) continue;
    if (!info.visible || !info.hasRing) noFocus.push(`${info.label}${info.visible ? "" : " (oculto)"}`);
  }
  if (noFocus.length)
    push({
      check: "focus-visible",
      id: "2.4.7",
      impact: "serious",
      help: "Controles sin indicador de foco (outline o box-shadow) o con foco en un elemento oculto",
      nodes: [...new Set(noFocus)],
    });

  return finalUrl;
}

async function horizontalOverflow(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    if (doc.scrollWidth <= doc.clientWidth + 1) return [];
    return Array.from(document.querySelectorAll("body *"))
      .filter((e) => {
        const r = e.getBoundingClientRect();
        return r.width > 0 && r.right > doc.clientWidth + 1 && getComputedStyle(e).position !== "fixed";
      })
      .slice(0, 5)
      .map((e) => `${e.tagName.toLowerCase()}.${String((e as HTMLElement).className).slice(0, 60)}`)
      .concat([`scrollWidth=${doc.scrollWidth} clientWidth=${doc.clientWidth}`]);
  });
}

for (const url of [...VIEWS, ...PUBLIC_VIEWS]) {
  test.describe(url, () => {
    if (PUBLIC_VIEWS.includes(url)) test.use({ session: "none" });

    test("WCAG 2.2 AA", async ({ page }, info) => {
      const finalUrl = await audit(page, url);

      // 1.4.12 Espaciado del texto
      await page.addStyleTag({
        content:
          "*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}",
      });
      await page.waitForTimeout(150);
      const clipped = await page.evaluate(() =>
        Array.from(document.querySelectorAll("body *"))
          .filter((e) => {
            const el = e as HTMLElement;
            const s = getComputedStyle(el);
            if (!el.innerText?.trim() || el.getClientRects().length === 0) return false;
            const clipsY = (s.overflowY === "hidden" || s.overflow === "hidden") && el.scrollHeight > el.clientHeight + 2;
            const clipsX = (s.overflowX === "hidden" || s.overflow === "hidden") && el.scrollWidth > el.clientWidth + 2;
            return (clipsY || clipsX) && !el.closest("[aria-hidden=true]") && !el.classList.contains("sr-only");
          })
          .slice(0, 6)
          .map((e) => `${e.tagName.toLowerCase()} «${(e as HTMLElement).innerText.trim().slice(0, 40)}»`),
      );
      if (clipped.length)
        findings.push({ url, finalUrl, check: "text-spacing", id: "1.4.12", impact: "moderate", help: "Texto recortado con el espaciado de WCAG", nodes: clipped });

      if (info.project.name === "mobile") {
        // 1.4.10 Reflow a 320 px
        await page.setViewportSize({ width: 320, height: 640 });
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        const over = await horizontalOverflow(page);
        if (over.length)
          findings.push({ url, finalUrl, check: "reflow", id: "1.4.10", impact: "serious", help: "Desplazamiento horizontal a 320 px", nodes: over });
      } else {
        // 1.4.4 Texto al 200 %
        await page.goto(url);
        await page.waitForLoadState("networkidle");
        await page.addStyleTag({ content: "html{font-size:200%!important}" });
        await page.waitForTimeout(150);
        const over = await horizontalOverflow(page);
        if (over.length)
          findings.push({ url, finalUrl, check: "resize-text", id: "1.4.4", impact: "serious", help: "Desplazamiento horizontal con el texto al 200 %", nodes: over });
      }
    });
  });
}

test.afterEach(async ({}, info) => {
  const dir = path.join(__dirname, "results");
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${info.project.name}.jsonl`);
  const status = { url: info.titlePath[1], check: "status", status: info.status, error: info.error?.message?.slice(0, 200) };
  fs.appendFileSync(file, [status, ...findings.splice(0)].map((f) => JSON.stringify(f)).join("\n") + "\n");
});
