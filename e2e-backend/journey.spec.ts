import { readFile } from "node:fs/promises";

import { expect, test, type Locator, type Page } from "@playwright/test";

import OUT_SOLID from "./out-solid.json";

/**
 * The reference journey of the backend (`scripts/recorrido.py`), through the interface and against
 * the real backend: a participant without an account plays DEMO-BECAS with the OUT_SOLID choices
 * and answers of `tests/recorridos.py` and `tests/evaluaciones.py`, and the summary shows what
 * `demo/recorridos-esperados.md` expects. Then the survey, the download and the erasure, as the
 * script does. `out-solid.json` holds those choices with the labels of `demo/scenario-becas.json`.
 */

type Kind = keyof typeof OUT_SOLID.evaluations;

/** Expected results of OUT_SOLID (demo/recorridos-esperados.md and tests/evaluaciones.py). */
const EXPECTED = {
  pretest: "33.33 / 100", // 2 of 6
  posttest: "100 / 100", // 6 of 6
  change: "Cambio observado: +66.67 puntos porcentuales",
  transfer: "4 de 5 respuestas correctas en las situaciones nuevas.", // tra5 wrong
  causal: /^1 de 1 respuestas correctas/, // only cau3 applies to OUT_SOLID
  decisions: /^8 decisiones tomadas/,
  // Only the 4 decisions evaluated for H05 count (bd/modelo-datos.md), all correct on this path.
  justifications: "Justificaciones adecuadas: 4 de 4",
  // The winning transition tr_solid, caused by D1 to D6.
  consequence: "Causado por: Qué datos pedir, Dónde guardar los documentos, Cómo será el formulario, Un componente de terceros, Cómo ordenar las solicitudes, Con qué datos probar",
};

function visibleLayout(page: Page): Locator {
  return page.locator("[data-layout]").filter({ visible: true });
}

async function goto(page: Page, path: string) {
  await page.goto(path);
  await page.locator("html[data-hydrated=true]").waitFor({ state: "attached", timeout: 30_000 });
}

/**
 * Answers the evaluation on screen: for each question it finds which prompt of the reference is
 * shown and picks its answer, then moves on with `next` until `finish` appears.
 */
async function answerEvaluation(page: Page, kind: Kind, next: RegExp, finish: string) {
  const view = visibleLayout(page);
  const questions = OUT_SOLID.evaluations[kind];
  for (let step = 0; step < questions.length; step++) {
    let current: (typeof questions)[number] | undefined;
    await expect(async () => {
      for (const question of questions) {
        if (await view.getByText(question.prompt, { exact: true }).first().isVisible()) current = question;
      }
      expect(current).toBeDefined();
    }).toPass();
    await view.getByRole("radiogroup").locator("label").filter({ hasText: current!.answer }).click();
    await expect(view.getByRole("radio", { checked: true })).toHaveCount(1);
    const done = view.getByRole("button", { name: finish });
    if (step === questions.length - 1) {
      await done.click();
      return;
    }
    await view.getByRole("button", { name: next }).click();
  }
}

test("a participant without an account completes DEMO-BECAS and the summary matches the backend", async ({ page }) => {
  const view = visibleLayout(page);

  // Instructions: the three acceptances create the participant.
  await goto(page, "/instructions");
  await view.getByRole("checkbox", { name: "Tengo 18 años o más." }).check();
  await view.getByRole("checkbox", { name: /He leído y acepto el Aviso de privacidad/ }).check();
  await view.getByRole("checkbox", { name: /Acepto los Términos y condiciones/ }).check();
  await view.getByRole("button", { name: "Continuar al pretest" }).click();
  await expect(page).toHaveURL(/\/pretest$/);

  // Pretest: 2 of 6 right.
  await answerEvaluation(page, "pretest", /Siguiente pregunta/, "Revisar respuestas");
  await view.getByRole("button", { name: "Enviar evaluación" }).click();
  await expect(view.getByRole("heading", { name: "Evaluación inicial enviada" })).toBeVisible();

  // The case: the eight decisions of OUT_SOLID, each with its reasons.
  await goto(page, "/case");
  await view.getByRole("button", { name: "Comenzar caso" }).click();
  for (const decision of OUT_SOLID.decisions) {
    await expect(view.getByRole("heading", { name: decision.title })).toBeVisible();
    await view.getByRole("radiogroup").locator("label").filter({ hasText: decision.option }).click();
    for (const reason of decision.reasons) await view.getByRole("checkbox", { name: reason }).check();
    await view.getByRole("button", { name: "Confirmar decisión" }).click();
    await page.getByRole("dialog", { name: "Confirma tu decisión" }).getByRole("button", { name: "Confirmar y continuar" }).click();
    await expect(view.getByRole("heading", { name: decision.title })).toBeHidden();
  }
  await expect(page).toHaveURL(/\/case\/outcome$/);
  await expect(view.getByRole("heading", { name: OUT_SOLID.outcome })).toBeVisible();

  // Final evaluations, in order.
  await goto(page, "/posttest");
  await answerEvaluation(page, "posttest", /Siguiente pregunta/, "Finalizar postest");
  await expect(page).toHaveURL(/\/transfer$/);
  await answerEvaluation(page, "transfer", /Siguiente situación/, "Finalizar evaluación");
  await page.getByRole("dialog", { name: "¿Finalizar la evaluación?" }).getByRole("button", { name: "Confirmar envío" }).click();
  await expect(page).toHaveURL(/\/causal$/);
  await answerEvaluation(page, "causal", /Siguiente pregunta/, "Finalizar evaluación");
  await expect(page).toHaveURL(/\/summary$/);

  // The summary shows what the backend computed for OUT_SOLID.
  await expect(view.getByText(EXPECTED.pretest)).toBeVisible();
  await expect(view.getByText(EXPECTED.posttest)).toBeVisible();
  await expect(view.getByText(EXPECTED.change)).toBeVisible();
  await expect(view.getByText(EXPECTED.transfer)).toBeVisible();
  await expect(view.getByText(EXPECTED.causal)).toBeVisible();
  await expect(view.getByText(EXPECTED.decisions)).toBeVisible();
  await expect(view.getByText(EXPECTED.justifications)).toBeVisible();
  await expect(view.getByRole("list", { name: "Consecuencias" })).toContainText(OUT_SOLID.outcome);
  await expect(view.getByText(EXPECTED.consequence)).toBeVisible();
  await goto(page, "/case/outcome");
  await expect(view.getByRole("heading", { name: OUT_SOLID.outcome })).toBeVisible();

  // The voluntary survey, sent once.
  await goto(page, "/summary");
  await view.getByRole("button", { name: /Responder encuesta/ }).click();
  const survey = page.getByRole("dialog", { name: "¿Qué te pareció la experiencia?" });
  await survey.getByRole("radiogroup", { name: /útil te pareció la simulación/ }).locator("label").nth(4).click();
  await survey.getByRole("button", { name: "Enviar" }).click();
  await expect(view.getByText(/Gracias por responder la encuesta/)).toBeVisible();
  await goto(page, "/summary");
  await expect(view.getByRole("button", { name: /Responder encuesta/ })).toHaveCount(0);

  // Download of the own data, then the erasure.
  await goto(page, "/my-data");
  const download = page.waitForEvent("download");
  await view.getByRole("button", { name: "Descargar mis datos" }).click();
  const data = JSON.parse(await readFile(await (await download).path(), "utf8"));
  expect(data.sessions).toHaveLength(1);
  expect(data.sessions[0].outcome_node_key).toBe("OUT_SOLID");
  expect(data.sessions[0].survey_answered).toBe(true);

  await view.getByRole("button", { name: "Borrar mis datos" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Borrar definitivamente" }).click();
  await expect(page).toHaveURL((url) => url.pathname === "/" && url.search === "?notice=data-erased");
  await expect(view.getByText("Comienza una nueva experiencia.")).toBeVisible();
  await goto(page, "/summary");
  await expect(page).toHaveURL(/\/login\?next=%2Fsummary$/);
});

test("an account signs in with the simulated issuer, accepts the documents and starts a session", async ({ page }) => {
  const view = visibleLayout(page);
  const email = `e2e.${Date.now().toString(36)}.${Math.random().toString(36).slice(2, 8)}@example.test`;
  // The simulated issuer does not check passwords; a sample value, never a real credential.
  const password = "Aa1".repeat(4);

  await goto(page, "/register?next=/instructions");
  await view.getByLabel("Apodo").fill("Ana");
  await view.getByLabel("Correo electrónico").fill(email);
  await view.getByLabel("Contraseña", { exact: true }).fill(password);
  await view.getByRole("button", { name: "Crear cuenta" }).click();
  // The whole path: `/register?next=/instructions` also ends with "/instructions".
  await expect(page).toHaveURL((url) => url.pathname === "/instructions");

  // A new account has no participant yet: the three acceptances, then the pretest.
  await view.getByRole("checkbox", { name: "Tengo 18 años o más." }).check();
  await view.getByRole("checkbox", { name: /He leído y acepto el Aviso de privacidad/ }).check();
  await view.getByRole("checkbox", { name: /Acepto los Términos y condiciones/ }).check();
  await view.getByRole("button", { name: "Continuar al pretest" }).click();
  await expect(page).toHaveURL(/\/pretest$/);
  await expect(view.getByText(OUT_SOLID.evaluations.pretest[0].prompt, { exact: true })).toBeVisible();

  // With an account the backend keeps the download and the erasure for the controller (403).
  await goto(page, "/my-data");
  await expect(view.getByText(/Con cuenta, la descarga y el borrado/)).toBeVisible();
  await expect(view.getByRole("button", { name: "Descargar mis datos" })).toHaveCount(0);
  const download = await page.request.get("/api/my-data");
  expect(download.status()).toBe(403);
});
