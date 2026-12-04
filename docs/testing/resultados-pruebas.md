# Resultados de las pruebas · nukyro-frontend

- Fecha y hora: 2026-11-29 22:23 (hora local)
- Rama: `test/e2e-docker-backend` (incluye Fase 6, Reanudar, Mis datos y la prueba contra Docker)
- Commit: `cb29b4e docs: explain how to run the e2e test against the backend in Docker`
- Navegador: Chrome instalado (`PLAYWRIGHT_CHROMIUM_EXECUTABLE`). e2e en escritorio (1440×1024) y móvil (390×844).
- Backend real para `e2e:backend`: nukyro-backend en Docker (clon local `b564a07`, v1.0.0; la API no cambió en 1.1.0–1.2.1), con el emisor simulado.

## Resumen

| Suite | Pasan | Fallan | Omitidas | Duración |
|---|--:|--:|--:|--:|
| `npm run lint` | OK | 0 | — | — |
| `npm run typecheck` | OK | 0 | — | — |
| `npm run build` | OK | 0 | — | — |
| Vitest (`npm test`) | 306 | 0 | 0 | 49 999 ms (suma de pruebas) |
| Playwright (`npm run e2e`, backend simulado) | 114 | 0 | 2 | 136 237 ms (reloj) |
| Playwright contra Docker (`npm run e2e:backend`) | 4 | 0 | 0 | 78 846 ms (reloj) |

Ninguna prueba falló en esta corrida. La intermitencia conocida de `e2e/pretest.spec.ts` ("resumes after a reload": recarga antes de que se guarde la respuesta) no apareció esta vez.

Las 2 omitidas de Playwright son pruebas solo de escritorio (`test.skip` en móvil): el panel de contexto del caso y el contador del sistema de diseño.

## Vitest (pruebas unitarias y de componentes)

| Archivo | Prueba | Resultado | Duración (ms) |
|---|---|---|--:|
| `src/components/icons/Icon.test.tsx` | Icon › draws every path exported from Figma with a fixed stroke | pasa | 6 |
| `src/components/icons/Icon.test.tsx` | Icon › exposes a name when it has a label | pasa | 189 |
| `src/components/icons/Icon.test.tsx` | Icon › is decorative by default | pasa | 33 |
| `src/components/layout/AppRail.test.tsx` | AppRail › runs the action of items without a route | pasa | 109 |
| `src/components/layout/AppRail.test.tsx` | AppRail › shows Inicio, Caso, Progreso and Ayuda by default | pasa | 392 |
| `src/components/layout/MobileMenu.test.tsx` | MobileMenu › opens the sections, the account and the animation setting | pasa | 496 |
| `src/components/layout/SkipLink.test.tsx` | SkipLink › points the desktop frame to its main content | pasa | 370 |
| `src/components/layout/SkipLink.test.tsx` | SkipLink › points the mobile frame to its own main content | pasa | 38 |
| `src/components/layout/UserMenu.session.test.tsx` | account in the menus › asks /api/session when the rail menu opens and offers to sign out | pasa | 409 |
| `src/components/layout/UserMenu.session.test.tsx` | account in the menus › offers no data page to a visitor without a participant | pasa | 90 |
| `src/components/layout/UserMenu.session.test.tsx` | account in the menus › offers to sign in to a participant without an account | pasa | 93 |
| `src/components/layout/UserMenu.session.test.tsx` | account in the menus › shows the account in the mobile menu | pasa | 169 |
| `src/components/layout/UserMenu.test.tsx` | UserMenu › closes with Escape and gives the focus back to the button | pasa | 112 |
| `src/components/layout/UserMenu.test.tsx` | UserMenu › opens the account panel and changes the animation preference | pasa | 570 |
| `src/components/nukyo/useNukyoMotion.test.ts` | useNukyoMotion › plays a reaction and goes back to idle in a loop | pasa | — |
| `src/components/nukyo/useNukyoMotion.test.ts` | useNukyoMotion › shows the still pose and does not follow the pointer with reduced animations | pasa | — |
| `src/components/ui/Button.test.tsx` | Button › can be a link | pasa | 33 |
| `src/components/ui/Button.test.tsx` | Button › does not respond while disabled | pasa | 88 |
| `src/components/ui/Button.test.tsx` | Button › is a plain button that responds to clicks | pasa | 274 |
| `src/components/ui/Button.test.tsx` | Button › uses the brand gradient in its mobile variant | pasa | 35 |
| `src/components/ui/Checkbox.test.tsx` | Checkbox › can be toggled with the keyboard | pasa | 110 |
| `src/components/ui/Checkbox.test.tsx` | Checkbox › toggles from its label and draws the marked box on desktop | pasa | 291 |
| `src/components/ui/Checkbox.test.tsx` | Checkbox › uses the ☐ / ☑ glyphs on mobile | pasa | 94 |
| `src/components/ui/Modal.test.tsx` | Modal › closes with the veil | pasa | 146 |
| `src/components/ui/Modal.test.tsx` | Modal › makes the page behind it inert while it is open | pasa | 110 |
| `src/components/ui/Modal.test.tsx` | Modal › traps the focus and gives it back when it closes | pasa | 603 |
| `src/components/ui/StageProgress.test.tsx` | StageProgress › computes the filled share of the bar | pasa | 3 |
| `src/components/ui/StageProgress.test.tsx` | StageProgress › writes the stage as in each design | pasa | 220 |
| `src/features/access/LoginView.test.tsx` | LoginView › announces an error of the whole form | pasa | 1 042 |
| `src/features/access/LoginView.test.tsx` | LoginView › clears the error of a field when it is edited | pasa | 355 |
| `src/features/access/LoginView.test.tsx` | LoginView › continues without an account through the instructions | pasa | 142 |
| `src/features/access/LoginView.test.tsx` | LoginView › moves the focus to the first field with an error | pasa | 850 |
| `src/features/access/LoginView.test.tsx` | LoginView › renders the desktop and mobile designs | pasa | 451 |
| `src/features/access/LoginView.test.tsx` | LoginView › sends valid data to the sign-in Server Action | pasa | 947 |
| `src/features/access/LoginView.test.tsx` | LoginView › shows and hides the password on mobile | pasa | 328 |
| `src/features/access/LoginView.test.tsx` | LoginView › shows field errors when the form is sent empty | pasa | 436 |
| `src/features/access/LoginView.test.tsx` | LoginView › shows wrong credentials from the backend and focuses the field | pasa | 962 |
| `src/features/access/RegisterView.test.tsx` | RegisterView › asks for a password of at least 8 characters | pasa | 1 524 |
| `src/features/access/RegisterView.test.tsx` | RegisterView › creates the account with its nickname | pasa | 1 106 |
| `src/features/access/RegisterView.test.tsx` | RegisterView › links to the login and opens the privacy notice in place | pasa | 302 |
| `src/features/access/RegisterView.test.tsx` | RegisterView › renders the register card with the nickname field | pasa | 394 |
| `src/features/access/RegisterView.test.tsx` | RegisterView › shows that the email is already registered | pasa | 1 176 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › moves the progress of a participant without an account to the account and drops its cookie | pasa | 6 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › never redirects outside the app | pasa | 2 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › registers, keeps the identity token and goes back to the safe destination | pasa | 37 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › reports an unreachable identity provider as an error of the whole form | pasa | 1 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › sends "Continuar sin cuenta" to the instructions, where the participant is born | pasa | 1 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › signs in to an existing account | pasa | 3 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › signs out: removes the cookies and goes to the login | pasa | 2 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › turns identity errors into field errors without a session | pasa | 2 |
| `src/features/access/actions.test.ts` | access Server Actions (simulated backend) › validates again on the server | pasa | 1 |
| `src/features/access/validation.test.ts` | access form validation › accepts a filled login | pasa | 0 |
| `src/features/access/validation.test.ts` | access form validation › asks for both login fields | pasa | 1 |
| `src/features/access/validation.test.ts` | access form validation › asks for the email and checks its format | pasa | 2 |
| `src/features/access/validation.test.ts` | register validation › accepts a complete account | pasa | 0 |
| `src/features/access/validation.test.ts` | register validation › asks for a nickname, an email and a password of at least 8 characters | pasa | 1 |
| `src/features/access/validation.test.ts` | register validation › limits the nickname to the 40 characters the backend accepts | pasa | 0 |
| `src/features/assessments/actions.test.ts` | evaluation Server Actions (simulated backend) › does not open a final evaluation before the outcome | pasa | 1 |
| `src/features/assessments/actions.test.ts` | evaluation Server Actions (simulated backend) › refuses an option of another question and malformed targets | pasa | 3 |
| `src/features/assessments/actions.test.ts` | evaluation Server Actions (simulated backend) › reports an expired session and a backend that does not answer | pasa | 1 |
| `src/features/assessments/actions.test.ts` | evaluation Server Actions (simulated backend) › saves an answer as soon as it is chosen | pasa | 39 |
| `src/features/assessments/actions.test.ts` | evaluation Server Actions (simulated backend) › sends only a complete evaluation, once | pasa | 6 |
| `src/features/case/CaseIntroView.test.tsx` | CaseIntroView with the backend › links to the simulator once the case started | pasa | 154 |
| `src/features/case/CaseIntroView.test.tsx` | CaseIntroView with the backend › reports why the case cannot start | pasa | 309 |
| `src/features/case/CaseIntroView.test.tsx` | CaseIntroView with the backend › shows the scenario's introduction and starts the case from its intro node | pasa | 679 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › asks for at least one reason before confirming, and sends the decision with them | pasa | 950 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › confirms a decision that asks for no reasons | pasa | 633 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › lists what happened before the evaluations, and the decisions with feedback after them | pasa | 351 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › says when no events happened | pasa | 90 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › shows an event and continues from it | pasa | 179 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › shows the decision node of the backend with lettered options | pasa | 612 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › shows the outcome the backend reached and its events | pasa | 144 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › shows why the backend refused a decision | pasa | 626 |
| `src/features/case/CaseLive.test.tsx` | case views with the backend › supports the decision with its situation and what happened so far | pasa | 226 |
| `src/features/case/CaseViews.test.tsx` | case views › asks to choose an option before confirming (Simulador de decisiones) | pasa | 319 |
| `src/features/case/CaseViews.test.tsx` | case views › confirms the decision and shows the outcome (Confirmación de decisión) | pasa | 320 |
| `src/features/case/CaseViews.test.tsx` | case views › enables the confirmation once an option is chosen (Opción seleccionada) | pasa | 487 |
| `src/features/case/CaseViews.test.tsx` | case views › introduces the case and starts it (Introducción al caso) | pasa | 681 |
| `src/features/case/CaseViews.test.tsx` | case views › lists the journey and asks to reflect without free text (Recorrido y retroalimentación) | pasa | 178 |
| `src/features/case/CaseViews.test.tsx` | case views › opens the case context from the rail and the banner (Contexto del caso abierto) | pasa | 630 |
| `src/features/case/CaseViews.test.tsx` | case views › opens the case context from the rail in the outcome view | pasa | 244 |
| `src/features/case/CaseViews.test.tsx` | case views › shows the effects of the decisions (Desenlace del caso) | pasa | 226 |
| `src/features/case/CaseViews.test.tsx` | case views › shows the support information and keeps the selection (Información de apoyo) | pasa | 483 |
| `src/features/case/actions.test.ts` | decisions and steps of the case (simulated backend) › continues from an event and reaches the outcome with the last decision | pasa | 4 |
| `src/features/case/actions.test.ts` | decisions and steps of the case (simulated backend) › records a decision and shows the node the backend chose | pasa | 4 |
| `src/features/case/actions.test.ts` | decisions and steps of the case (simulated backend) › refuses a decision without the reasons the node asks for | pasa | 2 |
| `src/features/case/actions.test.ts` | decisions and steps of the case (simulated backend) › refuses malformed input without calling the backend | pasa | 1 |
| `src/features/case/actions.test.ts` | startCase (simulated backend) › asks for the pretest first | pasa | 4 |
| `src/features/case/actions.test.ts` | startCase (simulated backend) › goes to the simulator when the case already started | pasa | 2 |
| `src/features/case/actions.test.ts` | startCase (simulated backend) › leaves the intro node and goes to the simulator | pasa | 38 |
| `src/features/case/actions.test.ts` | startCase (simulated backend) › refuses a malformed session | pasa | 2 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › asks for the three acceptances before starting | pasa | 920 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › brings the boxes back when the backend asks for them again | pasa | 296 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › explains the journey, how to take part and the data use | pasa | 772 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › opens and closes the full notice (Detalle del aviso) | pasa | 401 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › opens the notice and the terms from the boxes | pasa | 345 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › reports a backend that does not answer | pasa | 271 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › shows the notice in force of the backend instead of the illustrative copy | pasa | 222 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › starts directly when the documents were already accepted, and can start a new session | pasa | 210 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › starts with the notice open in the notice state | pasa | 326 |
| `src/features/instructions/InstructionsView.test.tsx` | InstructionsView › waits for the session before taking the acceptances (loading) | pasa | 135 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › accepts the documents for an account, without a participant cookie | pasa | 4 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › asks for the boxes when nobody accepted the documents in this browser | pasa | 2 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › creates the participant without an account, keeps its cookie and starts the first session | pasa | 36 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › refuses to start without the three boxes | pasa | 4 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › reports a backend that does not answer | pasa | 1 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › resumes a session whose pretest is pending instead of starting a twin | pasa | 4 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › starts a new session after a finished one | pasa | 3 |
| `src/features/instructions/actions.test.ts` | startJourney (simulated backend) › starts another session when asked, keeping the previous one | pasa | 3 |
| `src/features/my-data/MyDataView.test.tsx` | MyDataView › asks for confirmation before opposing | pasa | 341 |
| `src/features/my-data/MyDataView.test.tsx` | MyDataView › downloads the file through the BFF and reports a failure | pasa | 159 |
| `src/features/my-data/MyDataView.test.tsx` | MyDataView › erases only after a clear confirmation, and shows the error of the backend | pasa | 508 |
| `src/features/my-data/MyDataView.test.tsx` | MyDataView › offers the three rights to a participant without an account | pasa | 338 |
| `src/features/my-data/MyDataView.test.tsx` | MyDataView › says when the participant already opposed the statistics | pasa | 91 |
| `src/features/my-data/MyDataView.test.tsx` | MyDataView › with an account offers only the opposition and names the controller's contact | pasa | 74 |
| `src/features/my-data/actions.test.ts` | Mis datos (simulated backend) › downloads the participant's data as a JSON file, without the backend's cookie | pasa | 36 |
| `src/features/my-data/actions.test.ts` | Mis datos (simulated backend) › erases the data, removes the cookie and goes to the welcome view with a notice | pasa | 9 |
| `src/features/my-data/actions.test.ts` | Mis datos (simulated backend) › records the opposition to the statistics | pasa | 6 |
| `src/features/my-data/actions.test.ts` | Mis datos (simulated backend) › refuses the download to another site and explains an account or a missing participant | pasa | 4 |
| `src/features/my-data/actions.test.ts` | Mis datos (simulated backend) › reports a backend that does not answer | pasa | 1 |
| `src/features/my-data/actions.test.ts` | Mis datos (simulated backend) › tells an account that the erasure is asked to the controller | pasa | 11 |
| `src/features/posttest/FinalEvaluations.live.test.tsx` | final evaluations with the backend › answers the transfer situations with alternatives, sends them and goes to the causal evaluation | pasa | 873 |
| `src/features/posttest/FinalEvaluations.live.test.tsx` | final evaluations with the backend › saves the postest answers, sends it and goes to the transfer | pasa | 1 282 |
| `src/features/posttest/FinalEvaluations.live.test.tsx` | final evaluations with the backend › shows the causal understanding with the postest design and leads to the summary | pasa | 418 |
| `src/features/posttest/FinalEvaluations.live.test.tsx` | final evaluations with the backend › stays and explains when the send fails | pasa | 269 |
| `src/features/posttest/PosttestView.test.tsx` | PosttestView › answers every question and goes to the transfer evaluation | pasa | 1 393 |
| `src/features/posttest/PosttestView.test.tsx` | PosttestView › blocks moving on until an alternative is chosen (Postest) | pasa | 709 |
| `src/features/posttest/PosttestView.test.tsx` | PosttestView › moves the focus to the new question title | pasa | 362 |
| `src/features/posttest/PosttestView.test.tsx` | PosttestView › opens an answered question from Tu avance and keeps the answer | pasa | 631 |
| `src/features/posttest/PosttestView.test.tsx` | PosttestView › shows three numbers around the current question | pasa | 1 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › opens on the confirmation when the pretest was already sent | pasa | 66 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › resumes at the first unanswered question | pasa | 81 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › saves each answer as soon as it is chosen | pasa | 395 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › sends the evaluation once every answer is saved | pasa | 405 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › shows the backend's questions, with as many options as it sends and no sample badge | pasa | 521 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › shows the send error when the backend refuses it | pasa | 319 |
| `src/features/pretest/PretestView.live.test.tsx` | PretestView with the backend › undoes an answer the backend did not save and says so | pasa | 383 |
| `src/features/pretest/PretestView.test.tsx` | PretestView › blocks moving on until an option is chosen (Pregunta sin responder) | pasa | 1 392 |
| `src/features/pretest/PretestView.test.tsx` | PretestView › lists every answer and lets you edit one (Revisión antes de enviar) | pasa | 231 |
| `src/features/pretest/PretestView.test.tsx` | PretestView › offers to retry or go back after a failed send (Error de envío) | pasa | 217 |
| `src/features/pretest/PretestView.test.tsx` | PretestView › sends the evaluation and confirms it (Enviando y Evaluación enviada) | pasa | 485 |
| `src/features/pretest/PretestView.test.tsx` | PretestView › shows the last question with an answer and leads to the review (Última pregunta) | pasa | 355 |
| `src/features/summary/SummaryView.test.tsx` | SummaryView › answers the survey in its window and thanks the participant | pasa | 766 |
| `src/features/summary/SummaryView.test.tsx` | SummaryView › explains why the comparison is not available and marks the preview samples (Comparación pendiente) | pasa | 97 |
| `src/features/summary/SummaryView.test.tsx` | SummaryView › hides the survey when the backend does not offer it | pasa | 109 |
| `src/features/summary/SummaryView.test.tsx` | SummaryView › marks the pending evaluation and continues it (Evaluaciones pendientes) | pasa | 238 |
| `src/features/summary/SummaryView.test.tsx` | SummaryView › shows the results of the backend and goes back home (Resultados disponibles) | pasa | 728 |
| `src/features/summary/SummaryView.test.tsx` | SummaryView › skips the voluntary survey and remembers it | pasa | 303 |
| `src/features/summary/SurveyDialog.test.tsx` | SurveyDialog › closes with Cancelar without sending | pasa | 101 |
| `src/features/summary/SurveyDialog.test.tsx` | SurveyDialog › opens the privacy notice of the app and comes back with the answers kept | pasa | 390 |
| `src/features/summary/SurveyDialog.test.tsx` | SurveyDialog › sends only once the required question is answered, with the optional answers given | pasa | 467 |
| `src/features/summary/SurveyDialog.test.tsx` | SurveyDialog › shows that it is sending and then the error of the backend | pasa | 378 |
| `src/features/summary/SurveyDialog.test.tsx` | SurveyDialog › shows the note, the privacy notice and one 1–5 scale per question of the API | pasa | 507 |
| `src/features/summary/actions.test.ts` | survey Server Actions (simulated backend) › answers 409 while the final evaluations are pending | pasa | 2 |
| `src/features/summary/actions.test.ts` | survey Server Actions (simulated backend) › checks the answers again before calling the backend | pasa | 2 |
| `src/features/summary/actions.test.ts` | survey Server Actions (simulated backend) › refuses a session that is not the current one or not completed | pasa | 1 |
| `src/features/summary/actions.test.ts` | survey Server Actions (simulated backend) › remembers a skipped survey in an httpOnly cookie, without telling the backend | pasa | 2 |
| `src/features/summary/actions.test.ts` | survey Server Actions (simulated backend) › reports an expired session and a backend that does not answer | pasa | 2 |
| `src/features/summary/actions.test.ts` | survey Server Actions (simulated backend) › sends the answers of the current session once | pasa | 39 |
| `src/features/summary/content.test.ts` | summary content from the backend › gives the sign of a negative or null change, and decimals as the backend sends them | pasa | 1 |
| `src/features/summary/content.test.ts` | summary content from the backend › leaves out an evaluation the scenario does not include | pasa | 0 |
| `src/features/summary/content.test.ts` | summary content from the backend › lists a few consequences and points to the journey for the rest | pasa | 1 |
| `src/features/summary/content.test.ts` | summary content from the backend › marks the preview samples as illustrative | pasa | 1 |
| `src/features/summary/content.test.ts` | summary content from the backend › says when the session has no transfer, causal questions, justifications or consequences | pasa | 0 |
| `src/features/summary/content.test.ts` | summary content from the backend › shows the real scores, results, decisions and consequences | pasa | 4 |
| `src/features/summary/content.test.ts` | summary content from the backend › shows which final evaluation is pending and continues with the first one | pasa | 1 |
| `src/features/summary/content.test.ts` | summary content from the backend › waits for the comparison when a score is missing | pasa | 0 |
| `src/features/transfer/TransferView.test.tsx` | TransferView › asks to review the pending situations before finishing (Revisión de situaciones pendientes) | pasa | 285 |
| `src/features/transfer/TransferView.test.tsx` | TransferView › confirms the send when every situation has an answer (Confirmación de envío) | pasa | 219 |
| `src/features/transfer/TransferView.test.tsx` | TransferView › keeps reviewing when the window is dismissed | pasa | 532 |
| `src/features/transfer/TransferView.test.tsx` | TransferView › shows the first situation and marks answered ones (Transferencia del aprendizaje) | pasa | 1 649 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › asks before starting a new session (Confirmar nueva sesión) | pasa | 321 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › disables the action while checking the session (Comprobando sesión) | pasa | 109 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › offers the summary of a finished experience (Experiencia terminada) | pasa | 181 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › offers to resume a session in progress (Sesión en curso) | pasa | 192 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › opens with the dialog in the confirm state and leads to the instructions for a new session | pasa | 225 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › resumes at the stage of the newest session | pasa | 242 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › shows the error and retries the check (Error de comprobación) | pasa | 476 |
| `src/features/welcome/WelcomeView.test.tsx` | WelcomeView › without a session invites to start (Sin sesión) | pasa | 666 |
| `src/lib/access-policy.test.ts` | access policy › keeps the welcome, access and instructions views public | pasa | 0 |
| `src/lib/access-policy.test.ts` | access policy › lets a participant without an account in | pasa | 0 |
| `src/lib/access-policy.test.ts` | access policy › lets an account in | pasa | 0 |
| `src/lib/access-policy.test.ts` | access policy › never redirects a public page without a session | pasa | 0 |
| `src/lib/access-policy.test.ts` | access policy › protects every page of the journey after the instructions | pasa | 2 |
| `src/lib/access-policy.test.ts` | access policy › sends a journey page without a session to the login, with the way back | pasa | 1 |
| `src/lib/assessment.test.ts` | evaluations for the views › knows the four kinds of evaluation | pasa | 0 |
| `src/lib/assessment.test.ts` | evaluations for the views › resumes at the first unanswered question | pasa | 0 |
| `src/lib/assessment.test.ts` | evaluations for the views › shows the prompts and labels as they come and keeps the saved answers as letters | pasa | 3 |
| `src/lib/motion.test.ts` | motion preference › applies the stored choice before the page paints | pasa | 1 |
| `src/lib/motion.test.ts` | motion preference › ignores unknown stored values | pasa | 0 |
| `src/lib/motion.test.ts` | motion preference › resolves the mode from the preference and the OS setting | pasa | 3 |
| `src/lib/motion.test.ts` | motion preference › saves the choice and applies it to the page | pasa | 4 |
| `src/lib/nukyo-state.test.ts` | Nukyo's state from the backend › celebrates the results of the summary and points to a pending evaluation | pasa | 0 |
| `src/lib/nukyo-state.test.ts` | Nukyo's state from the backend › follows the type of the current node of the simulator | pasa | 0 |
| `src/lib/nukyo-state.test.ts` | Nukyo's state from the backend › follows the welcome state | pasa | 2 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | mixer › does not restart when the current state is requested again | pasa | 2 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | mixer › keeps decoration layers bounded under rapid changes | pasa | 6 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | mixer › settles on the target state once the blend is over | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | mixer › starts every blend from what is on screen (no jump on change) | pasa | 1 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | mixer › stays smooth under random, rapid state changes | pasa | 122 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › alert can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › alert produces finite values for a long time | pasa | 9 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › burst can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › burst produces finite values for a long time | pasa | 10 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › comet can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › comet produces finite values for a long time | pasa | 12 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › egg can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › egg produces finite values for a long time | pasa | 8 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › exclaim can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › exclaim produces finite values for a long time | pasa | 11 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › hexagon can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › hexagon produces finite values for a long time | pasa | 9 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › idle can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › idle produces finite values for a long time | pasa | 16 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › notify can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › notify produces finite values for a long time | pasa | 9 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › orbit can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › orbit produces finite values for a long time | pasa | 9 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › play can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › play produces finite values for a long time | pasa | 13 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › sleep can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › sleep produces finite values for a long time | pasa | 10 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › thinking can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › thinking produces finite values for a long time | pasa | 10 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › wide can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › wide produces finite values for a long time | pasa | 10 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › wink can be held indefinitely (no drift) | pasa | 0 |
| `src/lib/nukyo/engine/__tests__/mixer.test.ts` | states › wink produces finite values for a long time | pasa | 14 |
| `src/lib/preview.test.ts` | state preview (?state=) › falls back on unknown or missing values | pasa | 0 |
| `src/lib/preview.test.ts` | state preview (?state=) › ignores the URL when the preview is off | pasa | 0 |
| `src/lib/preview.test.ts` | state preview (?state=) › is only on when NUKYRO_PREVIEW_ENABLED is exactly 'true' | pasa | 2 |
| `src/lib/preview.test.ts` | state preview (?state=) › returns the requested state when it is valid | pasa | 0 |
| `src/lib/safe-redirect.test.ts` | loginPathFor › adds the way back only when there is one | pasa | 0 |
| `src/lib/safe-redirect.test.ts` | safeRedirectPath › does not send back to the access views or the API | pasa | 0 |
| `src/lib/safe-redirect.test.ts` | safeRedirectPath › keeps paths of this app with their query | pasa | 2 |
| `src/lib/safe-redirect.test.ts` | safeRedirectPath › refuses other origins and tricks that leave the app | pasa | 0 |
| `src/lib/server/auth.test.ts` | session summary › derives the journey from the newest session | pasa | 4 |
| `src/lib/server/auth.test.ts` | session summary › describes a participant without an account and its journey | pasa | 9 |
| `src/lib/server/auth.test.ts` | session summary › describes an account before and after it accepts the documents | pasa | 5 |
| `src/lib/server/auth.test.ts` | session summary › drops a participant cookie the backend no longer knows | pasa | 2 |
| `src/lib/server/auth.test.ts` | session summary › drops an identity token the backend refuses | pasa | 1 |
| `src/lib/server/auth.test.ts` | session summary › is anonymous without cookies | pasa | 2 |
| `src/lib/server/auth.test.ts` | session summary › keeps the cookies during a render, which cannot write them | pasa | 1 |
| `src/lib/server/auth.test.ts` | session summary › reports a backend that cannot be asked | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › adds Origin and X-Nukyro-Request to every write, as the backend's CSRF check wants | pasa | 2 |
| `src/lib/server/backend.test.ts` | backend client › answers with the simulated backend when MOCK_BACKEND is on | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › names errors without a contract body by their status | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › reads a removed participant cookie as null and an untouched one as undefined | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › reads with GET under /api/v1, without CSRF headers and without following redirects | pasa | 33 |
| `src/lib/server/backend.test.ts` | backend client › reports a missing BACKEND_URL or NUKYRO_ORIGIN | pasa | 2 |
| `src/lib/server/backend.test.ts` | backend client › reports a timeout | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › reports an unreachable backend | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › reports what the backend did with its participant cookie | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › sends the identity token as Bearer and the participant secret as the backend's cookie | pasa | 1 |
| `src/lib/server/backend.test.ts` | backend client › turns error answers into a BackendError with the contract code | pasa | 2 |
| `src/lib/server/entry.test.ts` | notice in force › asks the backend, and answers null when it cannot | pasa | 29 |
| `src/lib/server/entry.test.ts` | notice in force › leaves out documents that are not accepted on entry | pasa | 1 |
| `src/lib/server/entry.test.ts` | notice in force › summarizes the privacy notice and keeps the two documents with their versions | pasa | 4 |
| `src/lib/server/final-evaluations.test.ts` | final evaluations in order (simulated backend) › moves on once an evaluation is sent | pasa | 3 |
| `src/lib/server/final-evaluations.test.ts` | final evaluations in order (simulated backend) › opens the postest after the outcome, with the saved answers | pasa | 3 |
| `src/lib/server/final-evaluations.test.ts` | final evaluations in order (simulated backend) › sends back to the previous evaluation before its turn | pasa | 4 |
| `src/lib/server/final-evaluations.test.ts` | final evaluations in order (simulated backend) › starts from the instructions without a session | pasa | 39 |
| `src/lib/server/final-evaluations.test.ts` | final evaluations in order (simulated backend) › waits for the outcome | pasa | 2 |
| `src/lib/server/final-evaluations.test.ts` | status of the final evaluations (simulated backend) › lists them in order, the ones not in their turn yet as not sent | pasa | 5 |
| `src/lib/server/final-evaluations.test.ts` | where a session at its outcome resumes (simulated backend) › goes straight to the first final evaluation not sent, in order | pasa | 3 |
| `src/lib/server/final-evaluations.test.ts` | where a session at its outcome resumes (simulated backend) › goes to the summary once all of them are sent | pasa | 1 |
| `src/lib/server/final-evaluations.test.ts` | where a session at its outcome resumes (simulated backend) › keeps the stage of the other states | pasa | 1 |
| `src/lib/server/identity-provider.test.ts` | identity provider › dev-issuer › asks the issuer for a token with a stable subject and the nickname given on sign-up | pasa | 31 |
| `src/lib/server/identity-provider.test.ts` | identity provider › dev-issuer › never sends the password to the issuer | pasa | 2 |
| `src/lib/server/identity-provider.test.ts` | identity provider › dev-issuer › reports an issuer that does not answer or is not set up | pasa | 2 |
| `src/lib/server/identity-provider.test.ts` | identity provider › gives the same subject to the same email, whatever its case | pasa | 3 |
| `src/lib/server/identity-provider.test.ts` | identity provider › leaves Cognito pending until there is a user pool | pasa | 1 |
| `src/lib/server/identity-provider.test.ts` | identity provider › mock › signs up, then signs in only with the right password | pasa | 4 |
| `src/lib/server/identity-provider.test.ts` | identity provider › names an unknown nickname after the email | pasa | 1 |
| `src/lib/server/identity-provider.test.ts` | identity provider › uses the in-memory accounts with the simulated backend and the local issuer otherwise | pasa | 4 |
| `src/lib/server/journey.test.ts` | current session › is the newest one (the backend lists them oldest first) | pasa | 3 |
| `src/lib/server/journey.test.ts` | current session › resumes at the stage of its last confirmed milestone | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | rights of the participant in the simulated backend › downloads the data of a participant without an account as an attachment | pasa | 2 |
| `src/lib/server/mock-backend.test.ts` | rights of the participant in the simulated backend › erases the participant, removes its cookie and forgets it | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | rights of the participant in the simulated backend › records the opposition to the statistics, with or without an account, and stops offering the survey | pasa | 4 |
| `src/lib/server/mock-backend.test.ts` | rights of the participant in the simulated backend › refuses the download and the erasure to an account (403) and to a browser without a participant (401) | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › accepts the participant secrets the e2e tests make | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › answers 401 to the sessions of a browser without a participant | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › asks a new account for the three acceptances before its sessions | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › creates a participant with the three acceptances and gives it the cookie | pasa | 5 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › never falls back to the cookie when the token is not valid | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › opens an account, links the browser's progress and removes its cookie | pasa | 2 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › publishes the documents and scenarios of the entry | pasa | 1 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › refuses a write without the CSRF header | pasa | 30 |
| `src/lib/server/mock-backend.test.ts` | simulated backend › refuses acceptances without the age box or with another version | pasa | 2 |
| `src/lib/server/mock-backend.test.ts` | usefulness survey of the simulated backend › does not offer it before the session is completed | pasa | 2 |
| `src/lib/server/mock-backend.test.ts` | usefulness survey of the simulated backend › offers the six scales of the backend once the session is completed | pasa | 2 |
| `src/lib/server/mock-backend.test.ts` | usefulness survey of the simulated backend › requires usefulness and integers from 1 to 5, and nothing else | pasa | 3 |
| `src/lib/server/mock-backend.test.ts` | usefulness survey of the simulated backend › stores the answers once and stops offering it | pasa | 1 |
| `src/lib/server/request-origin.test.ts` | Origin check of the Route Handlers › accepts the same origin and refuses another one | pasa | 31 |
| `src/lib/server/request-origin.test.ts` | Origin check of the Route Handlers › only flags a foreign Origin for navigation endpoints | pasa | 1 |
| `src/lib/server/request-origin.test.ts` | Origin check of the Route Handlers › refuses unsafe methods that carry neither header | pasa | 0 |
| `src/lib/server/request-origin.test.ts` | Origin check of the Route Handlers › respects the host of a reverse proxy | pasa | 0 |
| `src/lib/server/request-origin.test.ts` | Origin check of the Route Handlers › uses Sec-Fetch-Site when there is no Origin | pasa | 1 |
| `src/lib/server/session.test.ts` | session cookies › follows what the backend did with its participant cookie | pasa | 1 |
| `src/lib/server/session.test.ts` | session cookies › keeps the identity token in an httpOnly cookie that goes a minute before the token | pasa | 7 |
| `src/lib/server/session.test.ts` | session cookies › keeps the participant secret 30 days, like the backend's cookie | pasa | 1 |
| `src/lib/server/session.test.ts` | session cookies › marks the cookies Secure in production | pasa | 1 |
| `src/lib/server/session.test.ts` | session cookies › never lets the identity cookie live past one hour after the token was issued | pasa | 1 |
| `src/lib/server/session.test.ts` | session cookies › reads both credentials back | pasa | 1 |
| `src/lib/server/session.test.ts` | session cookies › removes both cookies with the same attributes and maxAge 0 | pasa | 1 |

## Playwright · backend simulado (`npm run e2e`)

| Archivo | Prueba | Proyecto | Resultado | Duración (ms) |
|---|---|---|---|--:|
| `e2e/access.spec.ts` | access · login › continues without an account to the instructions, still without a session | escritorio | pasa | 8 101 |
| `e2e/access.spec.ts` | access · login › continues without an account to the instructions, still without a session | móvil | pasa | 4 536 |
| `e2e/access.spec.ts` | access · login › shows the login form with Nukyo's tip | escritorio | pasa | 5 029 |
| `e2e/access.spec.ts` | access · login › shows the login form with Nukyo's tip | móvil | pasa | 1 366 |
| `e2e/access.spec.ts` | access · login › validates the fields and then reports wrong credentials | escritorio | pasa | 6 303 |
| `e2e/access.spec.ts` | access · login › validates the fields and then reports wrong credentials | móvil | pasa | 3 335 |
| `e2e/access.spec.ts` | access · register › asks for the nickname first and keeps the typed values after a failed submit | escritorio | pasa | 4 387 |
| `e2e/access.spec.ts` | access · register › asks for the nickname first and keeps the typed values after a failed submit | móvil | pasa | 2 183 |
| `e2e/access.spec.ts` | access · register › creates an account with a nickname | escritorio | pasa | 8 242 |
| `e2e/access.spec.ts` | access · register › creates an account with a nickname | móvil | pasa | 4 225 |
| `e2e/access.spec.ts` | access · register › goes from the login to the register view and back | escritorio | pasa | 8 549 |
| `e2e/access.spec.ts` | access · register › goes from the login to the register view and back | móvil | pasa | 6 171 |
| `e2e/access.spec.ts` | access · register › reports an email that is already registered | escritorio | pasa | 10 261 |
| `e2e/access.spec.ts` | access · register › reports an email that is already registered | móvil | pasa | 4 615 |
| `e2e/accessibility.spec.ts` | accessibility › the OS setting reduces motion by default | escritorio | pasa | 2 915 |
| `e2e/accessibility.spec.ts` | accessibility › the OS setting reduces motion by default | móvil | pasa | 2 123 |
| `e2e/accessibility.spec.ts` | accessibility › the first Tab shows the skip link and it moves to the content | escritorio | pasa | 3 833 |
| `e2e/accessibility.spec.ts` | accessibility › the first Tab shows the skip link and it moves to the content | móvil | pasa | 2 407 |
| `e2e/accessibility.spec.ts` | accessibility › the stored animation preference applies before the page paints | escritorio | pasa | 2 721 |
| `e2e/accessibility.spec.ts` | accessibility › the stored animation preference applies before the page paints | móvil | pasa | 1 968 |
| `e2e/case.spec.ts` | case · introduction › shows the case of the session and starts it | escritorio | pasa | 13 721 |
| `e2e/case.spec.ts` | case · introduction › shows the case of the session and starts it | móvil | pasa | 10 678 |
| `e2e/case.spec.ts` | case · introduction › waits for the pretest before the case | escritorio | pasa | 7 208 |
| `e2e/case.spec.ts` | case · introduction › waits for the pretest before the case | móvil | pasa | 5 471 |
| `e2e/case.spec.ts` | case · preview › decides and confirms the sample dilemma | escritorio | pasa | 2 654 |
| `e2e/case.spec.ts` | case · preview › decides and confirms the sample dilemma | móvil | pasa | 2 787 |
| `e2e/case.spec.ts` | case · preview › opens the case context on desktop | escritorio | pasa | 3 749 |
| `e2e/case.spec.ts` | case · preview › opens the case context on desktop | móvil | omitida | 167 |
| `e2e/case.spec.ts` | case · preview › opens the support information | escritorio | pasa | 3 030 |
| `e2e/case.spec.ts` | case · preview › opens the support information | móvil | pasa | 2 834 |
| `e2e/case.spec.ts` | case · preview › previews the confirmation window | escritorio | pasa | 3 982 |
| `e2e/case.spec.ts` | case · preview › previews the confirmation window | móvil | pasa | 2 405 |
| `e2e/case.spec.ts` | case · simulator with the backend › decides with reasons, goes through an event and reaches the outcome and the journey | escritorio | pasa | 25 072 |
| `e2e/case.spec.ts` | case · simulator with the backend › decides with reasons, goes through an event and reaches the outcome and the journey | móvil | pasa | 17 439 |
| `e2e/case.spec.ts` | case · simulator with the backend › the outcome waits for the case | escritorio | pasa | 7 275 |
| `e2e/case.spec.ts` | case · simulator with the backend › the outcome waits for the case | móvil | pasa | 4 559 |
| `e2e/design-system.spec.ts` | design system page › buttons respond to clicks | escritorio | pasa | 2 612 |
| `e2e/design-system.spec.ts` | design system page › buttons respond to clicks | móvil | omitida | 232 |
| `e2e/design-system.spec.ts` | design system page › loads the brand fonts | escritorio | pasa | 2 245 |
| `e2e/design-system.spec.ts` | design system page › loads the brand fonts | móvil | pasa | 1 810 |
| `e2e/design-system.spec.ts` | design system page › shows the desktop rail or the mobile navigation tag | escritorio | pasa | 3 557 |
| `e2e/design-system.spec.ts` | design system page › shows the desktop rail or the mobile navigation tag | móvil | pasa | 1 869 |
| `e2e/instructions.spec.ts` | instructions · account › a new account accepts the documents before its first session | escritorio | pasa | 8 616 |
| `e2e/instructions.spec.ts` | instructions · account › a new account accepts the documents before its first session | móvil | pasa | 5 948 |
| `e2e/instructions.spec.ts` | instructions · participant who already accepted › opens with the notice in the preview state | escritorio | pasa | 2 671 |
| `e2e/instructions.spec.ts` | instructions · participant who already accepted › opens with the notice in the preview state | móvil | pasa | 2 267 |
| `e2e/instructions.spec.ts` | instructions · participant who already accepted › starts without the boxes, then the welcome view resumes that session | escritorio | pasa | 7 888 |
| `e2e/instructions.spec.ts` | instructions · participant who already accepted › starts without the boxes, then the welcome view resumes that session | móvil | pasa | 6 245 |
| `e2e/instructions.spec.ts` | instructions · participant without an account › continuing without an account accepts the three documents and starts the session | escritorio | pasa | 6 062 |
| `e2e/instructions.spec.ts` | instructions · participant without an account › continuing without an account accepts the three documents and starts the session | móvil | pasa | 4 258 |
| `e2e/instructions.spec.ts` | instructions · participant without an account › shows the notice in force of the backend | escritorio | pasa | 3 048 |
| `e2e/instructions.spec.ts` | instructions · participant without an account › shows the notice in force of the backend | móvil | pasa | 2 207 |
| `e2e/my-data.spec.ts` | my data · participant without an account › erases the data after a clear confirmation and starts over | escritorio | pasa | 5 648 |
| `e2e/my-data.spec.ts` | my data · participant without an account › erases the data after a clear confirmation and starts over | móvil | pasa | 4 295 |
| `e2e/my-data.spec.ts` | my data · participant without an account › opens from the account menu and downloads the data as a JSON file | escritorio | pasa | 4 915 |
| `e2e/my-data.spec.ts` | my data · participant without an account › opens from the account menu and downloads the data as a JSON file | móvil | pasa | 4 043 |
| `e2e/my-data.spec.ts` | my data · participant without an account › opposes the statistical use after confirming, and it stays recorded | escritorio | pasa | 4 127 |
| `e2e/my-data.spec.ts` | my data · participant without an account › opposes the statistical use after confirming, and it stays recorded | móvil | pasa | 3 768 |
| `e2e/posttest.spec.ts` | posttest › cannot skip a question, saves the answers and reaches the transfer evaluation | escritorio | pasa | 26 271 |
| `e2e/posttest.spec.ts` | posttest › cannot skip a question, saves the answers and reaches the transfer evaluation | móvil | pasa | 18 845 |
| `e2e/posttest.spec.ts` | posttest › waits for the outcome of the case | escritorio | pasa | 7 146 |
| `e2e/posttest.spec.ts` | posttest › waits for the outcome of the case | móvil | pasa | 4 215 |
| `e2e/pretest.spec.ts` | pretest · preview › a failed send can be retried | escritorio | pasa | 4 351 |
| `e2e/pretest.spec.ts` | pretest · preview › a failed send can be retried | móvil | pasa | 3 852 |
| `e2e/pretest.spec.ts` | pretest · preview › the review edits an answer | escritorio | pasa | 2 682 |
| `e2e/pretest.spec.ts` | pretest · preview › the review edits an answer | móvil | pasa | 1 837 |
| `e2e/pretest.spec.ts` | pretest · with the backend › cannot skip an unanswered question | escritorio | pasa | 4 317 |
| `e2e/pretest.spec.ts` | pretest · with the backend › cannot skip an unanswered question | móvil | pasa | 3 043 |
| `e2e/pretest.spec.ts` | pretest · with the backend › saves each answer, resumes after a reload and sends | escritorio | pasa | 13 083 |
| `e2e/pretest.spec.ts` | pretest · with the backend › saves each answer, resumes after a reload and sends | móvil | pasa | 8 565 |
| `e2e/pretest.spec.ts` | pretest · with the backend › without a session it starts from the instructions | escritorio | pasa | 4 038 |
| `e2e/pretest.spec.ts` | pretest · with the backend › without a session it starts from the instructions | móvil | pasa | 3 001 |
| `e2e/resume.spec.ts` | resume after the outcome › goes straight to the final evaluation still pending | escritorio | pasa | 24 804 |
| `e2e/resume.spec.ts` | resume after the outcome › goes straight to the final evaluation still pending | móvil | pasa | 20 459 |
| `e2e/session.spec.ts` | session · protected routes › a journey page without a session goes to the login | escritorio | pasa | 3 812 |
| `e2e/session.spec.ts` | session · protected routes › a journey page without a session goes to the login | móvil | pasa | 1 655 |
| `e2e/session.spec.ts` | session · protected routes › an identity token the backend refuses is dropped and the journey asks for the login | escritorio | pasa | 2 554 |
| `e2e/session.spec.ts` | session · protected routes › an identity token the backend refuses is dropped and the journey asks for the login | móvil | pasa | 2 282 |
| `e2e/session.spec.ts` | session · protected routes › register, sign out and sign in again come back to the protected page | escritorio | pasa | 9 129 |
| `e2e/session.spec.ts` | session · protected routes › register, sign out and sign in again come back to the protected page | móvil | pasa | 9 840 |
| `e2e/session.spec.ts` | session · protected routes › the instructions stay open without a session, to accept the documents there | escritorio | pasa | 3 443 |
| `e2e/session.spec.ts` | session · protected routes › the instructions stay open without a session, to accept the documents there | móvil | pasa | 1 664 |
| `e2e/session.spec.ts` | session · the token never reaches the browser › /api/session refuses another origin | escritorio | pasa | 456 |
| `e2e/session.spec.ts` | session · the token never reaches the browser › /api/session refuses another origin | móvil | pasa | 147 |
| `e2e/session.spec.ts` | session · the token never reaches the browser › the cookie is httpOnly and neither the page nor /api/session shows the token | escritorio | pasa | 4 655 |
| `e2e/session.spec.ts` | session · the token never reaches the browser › the cookie is httpOnly and neither the page nor /api/session shows the token | móvil | pasa | 3 313 |
| `e2e/summary.spec.ts` | summary › previews the available results with sample data, marked as such | escritorio | pasa | 2 687 |
| `e2e/summary.spec.ts` | summary › previews the available results with sample data, marked as such | móvil | pasa | 1 748 |
| `e2e/summary.spec.ts` | summary › previews the pending comparison state | escritorio | pasa | 2 399 |
| `e2e/summary.spec.ts` | summary › previews the pending comparison state | móvil | pasa | 1 847 |
| `e2e/summary.spec.ts` | summary › previews the pending evaluations state | escritorio | pasa | 2 610 |
| `e2e/summary.spec.ts` | summary › previews the pending evaluations state | móvil | pasa | 2 124 |
| `e2e/summary.spec.ts` | summary › shows the scores of the backend, answers the survey and it does not come back | escritorio | pasa | 26 930 |
| `e2e/summary.spec.ts` | summary › shows the scores of the backend, answers the survey and it does not come back | móvil | pasa | 25 024 |
| `e2e/summary.spec.ts` | summary › skipping the survey keeps the main action and it stays skipped after reloading | escritorio | pasa | 25 806 |
| `e2e/summary.spec.ts` | summary › skipping the survey keeps the main action and it stays skipped after reloading | móvil | pasa | 24 114 |
| `e2e/summary.spec.ts` | summary › with a final evaluation pending, continues with the one that is missing | escritorio | pasa | 22 765 |
| `e2e/summary.spec.ts` | summary › with a final evaluation pending, continues with the one that is missing | móvil | pasa | 21 650 |
| `e2e/transfer.spec.ts` | transfer and causal understanding › answers the situations with alternatives, then the causal evaluation, and reaches the summary | escritorio | pasa | 24 255 |
| `e2e/transfer.spec.ts` | transfer and causal understanding › answers the situations with alternatives, then the causal evaluation, and reaches the summary | móvil | pasa | 18 571 |
| `e2e/transfer.spec.ts` | transfer and causal understanding › previews the pending situations window and opens the first one | escritorio | pasa | 2 194 |
| `e2e/transfer.spec.ts` | transfer and causal understanding › previews the pending situations window and opens the first one | móvil | pasa | 1 729 |
| `e2e/welcome.spec.ts` | welcome · session states › a failed check can be retried | escritorio | pasa | 3 661 |
| `e2e/welcome.spec.ts` | welcome · session states › a failed check can be retried | móvil | pasa | 3 394 |
| `e2e/welcome.spec.ts` | welcome · session states › a finished experience leads to the summary | escritorio | pasa | 2 312 |
| `e2e/welcome.spec.ts` | welcome · session states › a finished experience leads to the summary | móvil | pasa | 3 029 |
| `e2e/welcome.spec.ts` | welcome · session states › a session in progress can be resumed | escritorio | pasa | 2 649 |
| `e2e/welcome.spec.ts` | welcome · session states › a session in progress can be resumed | móvil | pasa | 3 255 |
| `e2e/welcome.spec.ts` | welcome · session states › checking disables the action | escritorio | pasa | 2 248 |
| `e2e/welcome.spec.ts` | welcome · session states › checking disables the action | móvil | pasa | 1 778 |
| `e2e/welcome.spec.ts` | welcome · session states › starting a new session asks for confirmation | escritorio | pasa | 4 621 |
| `e2e/welcome.spec.ts` | welcome · session states › starting a new session asks for confirmation | móvil | pasa | 3 916 |
| `e2e/welcome.spec.ts` | welcome · session states › the preview ignores unknown states | escritorio | pasa | 1 620 |
| `e2e/welcome.spec.ts` | welcome · session states › the preview ignores unknown states | móvil | pasa | 2 123 |
| `e2e/welcome.spec.ts` | welcome · session states › without a session it starts with the instructions | escritorio | pasa | 2 651 |
| `e2e/welcome.spec.ts` | welcome · session states › without a session it starts with the instructions | móvil | pasa | 2 193 |

## Playwright · backend real en Docker (`npm run e2e:backend`)

| Archivo | Prueba | Proyecto | Resultado | Duración (ms) |
|---|---|---|---|--:|
| `e2e-backend/journey.spec.ts` | a participant without an account completes DEMO-BECAS and the summary matches the backend | escritorio | pasa | 29 032 |
| `e2e-backend/journey.spec.ts` | a participant without an account completes DEMO-BECAS and the summary matches the backend | móvil | pasa | 30 221 |
| `e2e-backend/journey.spec.ts` | an account signs in with the simulated issuer, accepts the documents and starts a session | escritorio | pasa | 5 805 |
| `e2e-backend/journey.spec.ts` | an account signs in with the simulated issuer, accepts the documents and starts a session | móvil | pasa | 3 165 |

## Qué comprueba la prueba contra Docker

- Sin cuenta: DEMO-BECAS con las elecciones de `OUT_SOLID` de `scripts/recorrido.py`; el resumen coincide con `demo/recorridos-esperados.md`: pretest 33.33 / 100, postest 100 / 100, cambio +66.67, transferencia 4 de 5, causal 1 de 1, 8 decisiones, justificaciones 4 de 4 y la consecuencia `tr_solid` causada por D1 a D6. Luego encuesta, descarga de datos y borrado.
- Con cuenta (emisor simulado): registro, tres aceptaciones, pretest; "Mis datos" solo ofrece la oposición y la descarga responde 403.

## Reportes detallados (no se versionan)

Los reportes JSON y HTML de cada corrida pesan y cambian en cada ejecución, así que no entran al
repositorio. Para regenerarlos, desde la raíz del frontend (PowerShell; `<carpeta>` es cualquier
carpeta fuera del repositorio):

```powershell
npx vitest run --reporter=default --reporter=json --outputFile=<carpeta>\vitest.json
```

```powershell
$env:PLAYWRIGHT_JSON_OUTPUT_NAME = "<carpeta>\e2e.json"; $env:PLAYWRIGHT_HTML_OUTPUT_DIR = "<carpeta>\e2e-html"; $env:PLAYWRIGHT_HTML_OPEN = "never"; npx playwright test --reporter=list,json,html
```

Contra el backend en Docker, con el entorno de [`e2e-backend.md`](../backend/e2e-backend.md)
(`E2E_BACKEND_CA` y `E2E_ISSUER_URL`):

```powershell
$env:PLAYWRIGHT_JSON_OUTPUT_NAME = "<carpeta>\e2e-backend.json"; $env:PLAYWRIGHT_HTML_OUTPUT_DIR = "<carpeta>\e2e-backend-html"; $env:PLAYWRIGHT_HTML_OPEN = "never"; npm run e2e:backend -- --reporter=list,json,html
```

Para abrir un reporte HTML:

```powershell
npx playwright show-report <carpeta>\e2e-html
```

Para usar un Chrome ya instalado en lugar del de Playwright, agrega `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.
El HTML de Vitest requiere `\vitest/ui`, que no está instalado; su detalle está en las tablas de arriba.
