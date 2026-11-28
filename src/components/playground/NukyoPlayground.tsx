"use client";

import { useEffect, useRef, useState } from "react";

import { NUKYO_STATES, NUKYO_STATE_DEFINITIONS, Nukyo, useNukyo, type NukyoState } from "@/lib/nukyo";

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Simulated question/answer request. */
async function fakeAnswer(shouldFail: boolean) {
  await wait(2600);
  if (shouldFail) throw new Error("The answer could not be generated");
  return "42";
}

const buttonBase =
  "rounded-full px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-500";

export function NukyoPlayground() {
  const nukyo = useNukyo("idle");
  const [followPointer, setFollowPointer] = useState(true);
  const [log, setLog] = useState<string[]>([]);
  const stressTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [stressing, setStressing] = useState(false);

  const addLog = (line: string) => setLog((lines) => [line, ...lines].slice(0, 6));

  const stopStress = () => {
    if (stressTimer.current) clearInterval(stressTimer.current);
    stressTimer.current = null;
    setStressing(false);
  };

  useEffect(() => stopStress, []);

  const pick = (state: NukyoState) => {
    stopStress();
    nukyo.setState(state);
  };

  const ask = async (shouldFail: boolean) => {
    stopStress();
    addLog(shouldFail ? "Question sent (will fail)…" : "Question sent…");
    try {
      const answer = await nukyo.track(fakeAnswer(shouldFail));
      addLog(`Answer received: ${answer}`);
    } catch (error) {
      addLog(`Error: ${(error as Error).message}`);
    }
  };

  const load = async () => {
    stopStress();
    addLog("Loading…");
    await nukyo.track(wait(3500), { pending: "orbit", success: "idle", settleAfterMs: 0 });
    addLog("Loaded");
  };

  const stress = () => {
    if (stressing) return stopStress();
    setStressing(true);
    addLog("Random state every 120–320 ms");
    const step = () => {
      const next = NUKYO_STATES[Math.floor(Math.random() * NUKYO_STATES.length)];
      nukyo.setState(next);
    };
    step();
    stressTimer.current = setInterval(step, 120 + Math.random() * 200);
  };

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-4 py-10 text-violet-950 dark:text-violet-50">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">Nukyo playground</h1>
        <p className="text-sm opacity-70">
          Change the state at any moment, even in the middle of a transition: every change blends from what is on
          screen.
        </p>
      </header>

      <section className="grid items-center gap-8 md:grid-cols-[1fr_1fr]">
        <div className="flex flex-col items-center gap-3">
          <Nukyo state={nukyo.state} size="min(80vw, 360px)" followPointer={followPointer} />
          <p className="text-sm">
            Current state: <code className="rounded bg-violet-100 px-1.5 py-0.5 dark:bg-violet-900">{nukyo.state}</code>
          </p>
        </div>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide opacity-70">States</h2>
            <div className="flex flex-wrap gap-2">
              {NUKYO_STATES.map((state) => (
                <button
                  key={state}
                  type="button"
                  aria-pressed={nukyo.state === state}
                  onClick={() => pick(state)}
                  className={`${buttonBase} ${
                    nukyo.state === state
                      ? "bg-violet-600 text-white"
                      : "bg-violet-100 text-violet-900 hover:bg-violet-200 dark:bg-violet-900 dark:text-violet-100 dark:hover:bg-violet-800"
                  }`}
                >
                  {NUKYO_STATE_DEFINITIONS[state].label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide opacity-70">Scenarios</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => ask(false)} className={`${buttonBase} bg-violet-950 text-white dark:bg-white dark:text-violet-950`}>
                Question: success
              </button>
              <button type="button" onClick={() => ask(true)} className={`${buttonBase} bg-violet-950 text-white dark:bg-white dark:text-violet-950`}>
                Question: failure
              </button>
              <button type="button" onClick={load} className={`${buttonBase} bg-violet-950 text-white dark:bg-white dark:text-violet-950`}>
                Loading
              </button>
              <button type="button" onClick={stress} aria-pressed={stressing} className={`${buttonBase} bg-violet-950 text-white dark:bg-white dark:text-violet-950`}>
                {stressing ? "Stop rapid changes" : "Rapid changes"}
              </button>
            </div>
            <label className="mt-1 flex items-center gap-2 text-sm">
              <input type="checkbox" checked={followPointer} onChange={(e) => setFollowPointer(e.target.checked)} />
              Eyes follow the pointer (idle)
            </label>
          </div>

          <ol className="min-h-24 rounded-xl bg-violet-50 p-3 font-mono text-xs dark:bg-violet-950/60" aria-live="polite">
            {log.length === 0 ? <li className="opacity-50">Scenario log</li> : log.map((line, i) => <li key={`${i}-${line}`}>{line}</li>)}
          </ol>
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide opacity-70">Every state at once</h2>
        <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-7">
          {NUKYO_STATES.map((state) => (
            <figure key={state} className="flex flex-col items-center gap-1">
              <Nukyo state={state} size={96} label={`Nukyo: ${state}`} />
              <figcaption className="text-xs opacity-70">{state}</figcaption>
            </figure>
          ))}
        </div>
      </section>
    </main>
  );
}
