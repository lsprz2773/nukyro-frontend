# Nukyo

Animated SVG mascot of Nukyro. No animation library: every state is a pure
function of time, and a small mixer blends states so the character can switch
at any moment without jumps.

## Usage

```tsx
"use client";

import { Nukyo, useNukyo } from "@/lib/nukyo";

export function AnswerBox() {
  const nukyo = useNukyo(); // starts in "idle"

  async function ask() {
    // thinking while it runs -> wink on success / exclaim on error -> back to idle
    await nukyo.track(fetchAnswer());
  }

  return (
    <>
      <Nukyo state={nukyo.state} size={160} followPointer />
      <button onClick={ask}>Ask</button>
    </>
  );
}
```

`<Nukyo />` is a client component, but it can be rendered from a Server
Component: the first frame is rendered on the server and the animation starts
after hydration.

### `<Nukyo />` props

| Prop            | Type                | Default   | Description                                              |
| --------------- | ------------------- | --------- | -------------------------------------------------------- |
| `state`         | `NukyoState`        | `"idle"`  | State to show. Changing it blends smoothly, at any time. |
| `size`          | `number \| string`  | `200`     | Width and height (numbers are px).                       |
| `followPointer` | `boolean`           | `false`   | Eyes follow the pointer in states that allow it.         |
| `paused`        | `boolean`           | `false`   | Stops the animation loop.                                |
| `still`         | `boolean`           | `false`   | Shows the still pose of the state, like reduced motion.  |
| `label`         | `string`            | `"Nukyo"` | Accessible name.                                         |
| `ref`           | `Ref<NukyoHandle>`  |           | `setState(state)` / `getState()` without re-rendering.   |

### `useNukyo(initial?)`

Returns `{ state, setState, flash, track }`:

- `setState(state)`: switch now.
- `flash(state, ms?, then?)`: show a state for a while, then go to `then` (`"idle"`).
- `track(promise | () => promise, options?)`: `pending` while it runs, then
  `success` or `error`, then `settle`. Defaults: `thinking`, `wink`, `exclaim`,
  `idle`. A newer call cancels the follow-ups of an older one.

### States

`idle`, `thinking`, `wink`, `wide`, `alert`, `notify`, `exclaim`, `sleep`,
`egg`, `hexagon`, `play`, `orbit`, `burst`, `comet`. All of them loop, so any
state can be held for as long as needed (for example `thinking` while waiting
for an answer, `orbit` while loading).

## How transitions work

Each state change creates a blend between what is on screen right now and the
new state. If a blend is already running, it becomes the starting point of the
new one, so the mixer is a small tree of blends. Every state keeps running on
its own clock while it fades out (nothing is frozen), and blends use
smootherstep, which starts and ends with zero velocity. Requesting the state
that is already active does nothing, so calling `setState("thinking")`
repeatedly never restarts the animation.

## Structure

```
engine/   pure TypeScript, no React, no DOM (testable, server safe)
  math.ts       easings, noise, PRNG
  geometry.ts   viewBox, radial silhouettes (circle, egg, hexagon)
  pose.ts       Pose type, defaults, interpolation
  decor.ts      sparkles, "!", rings... as SVG markup
  states.ts     the 14 states
  mixer.ts      blend tree for seamless state changes
render/
  attributes.ts frame -> SVG attributes (shared by server and client)
react/
  Nukyo.tsx     the component (requestAnimationFrame loop)
  useNukyo.ts   state helper
```

Respects `prefers-reduced-motion`: the character then switches between still
poses.

## Playground

`/playground` lists every state and simulates the app scenarios (answer OK,
answer fails, loading, rapid random changes). It is enabled by
`NUKYO_PLAYGROUND_ENABLED` (see `.env.example`); set it to `false` to hide the
route.

## Tests

```bash
npm test
```
