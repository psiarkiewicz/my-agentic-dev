---
name: chaos-test
description: Two-layer monkey-on-a-typewriter chaos testing and adversarial fuzzing. Use when asked to chaos-test, monkey-test, fuzz, stress-test state machines or UI flows, press wrong keys at the wrong time, or hunt soft-locks and timing races.
---

# Chaos Test

Systematic **"monkey on a typewriter"** QA: drive an application with seeded randomized scripts, wrong-key bursts, erratic clicks, and adversarial interleavings across both a fast deterministic state/UI fuzzer and a real headless browser — then fix every root cause and lock each bug with a deterministic regression test.

## Phase 1: Map Surfaces & Invariants

Before writing a single line of harness code, inspect the project (`AGENTS.md`, `ARCHITECTURE.md`, `GLOSSARY.md`, existing tests/QA runners) and enumerate:

1. **Configuration matrix** — every mode, role, variant, map/route, feature toggle, and persistence path that should be rotated across seeds.
2. **Input channels** — global & contextual keyboard shortcuts, pointer clicks/right-clicks/drags/wheel, form controls, dialogs/drawers, Undo/Redo, and async loops (AI turn schedulers, animations, timers, background fetches).
3. **Hard invariants** — concrete assertions checked continuously during and after every chaos script (adapt from the reference table below).

**Done when:** you have named the exact surfaces, configuration dimensions, and per-step invariants the harness will enforce.

## Phase 2: Build the Two-Layer Seeded Harness

Always use a **seeded PRNG** (logging `seed` and `step` on every assertion) so any failure reproduces on demand.

### Layer 1: Fast Deterministic Fuzzer + Mounted UI (Permanent Test Suite)

Add a permanent test file in the project's test suite containing three parts:

1. **Deep state/engine fuzzer** — `100+` seeded scripts × `50–100+` steps (~`5,000–12,000+` actions) rotating through the full configuration matrix. Mix legal actions, out-of-order/invalid commands, mid-action modifiers, terminal/edge mutations (killing/deleting the active entity, exhausting resources), and random Undo steps. Assert every invariant after every step plus deterministic replay parity when the app uses event/command logs.
2. **Mounted-UI chaos** — `10–20` seeded scripts driving the real UI component/HUD with wrong-key storms, canvas/element clicks, right-clicks, hover/wheel events, modal opens & `Escape` closes, Undo, and mode/speed toggles.
   - *DOM-emulator memory guard:* `happy-dom`/`jsdom` retain detached elements with event listeners until the window closes; keep high-volume (`100+` script) fuzzing in pure state tests and bound mounted-DOM loops per test file so V8 never OOMs.
3. **Targeted adversarial interleavings** — explicit hand-crafted sequences random walks rarely hit in exact order:
   - Partial action → mid-flow power/modifier/settings edit → resume action → Undo across phase/round/terminal boundary → retry.
   - Destroying/deleting/disabling the currently active or selected entity mid-flow (via side-effects, overrides, or inline steppers).
   - Opening a dialog/drawer, then triggering Undo, state reload, or phase transition.
   - Interrupting async timers / AI steppers with Pause, Speed change, Undo, Edit mode, or navigation.

### Layer 2: Real Headless Browser Chaos Pass

Run a Playwright / headless-Chromium script against the real dev or preview server (`1440×900`, plus mobile width when responsive) executing **4–6 seeded sessions** that cover:

1. **Core interactive flows** — wrong-key bursts on menus/forms/workspaces, real pointer clicks/right-clicks/drags/wheel on canvases and controls, real `<dialog>.showModal()` / `Escape` / focus transitions, and rapid view/camera/filter toggling during active `requestAnimationFrame` animations.
2. **Async & timer race sessions** — exercising AI/auto-play/polling loops while hammering Pause, Speed, Undo, Edit toggles, and navigation.
3. **Full variant & asset 404 sweep** — cycling every faction/theme/tab/route/map in the real browser and asserting `0` HTTP 4xx/5xx responses and `0` console errors/warnings.
4. **Live browser invariants** — fail on any `pageerror`, `console.error`, `console.warning`, HTTP `>= 400`, `NaN`/`Infinity` camera or geometry coordinates, broken copy tokens (`NaN`, `undefined`, raw spec markers), stuck modals, or layout shift (`CLS`).

Keep throwaway browser runner scripts in a scratch directory outside the repo unless the project maintains a dedicated Playwright chaos script; promote every bug it finds into a fast permanent regression test.

**Done when:** both Layer 1 and Layer 2 run unattended via single commands, print seed/step context on failure, and enforce every Phase 1 invariant.

## Phase 3: Run, Minimise, Fix Root Causes & Lock Regressions

Run Layer 1 and Layer 2. For **every** failure, console error, warning, 404, soft-lock, or layout shift:

1. **Capture & shrink** — pin the failing `seed` and `step`, and narrow down the exact transition that broke the invariant.
2. **Fix the root cause in production code** — repair the underlying state reducer, validator, UI lifecycle, timer guard, or CSS rule. Keep invariants strict; adjust the harness only when the harness itself sent a broken selector or expected wrong domain behavior.
3. **Lock a deterministic regression test** — add a focused, fast test in Layer 1 reproducing that exact bug so it can never regress.
4. **Re-run both layers** — repeat until Layer 1 and Layer 2 pass with **0 invariant failures, 0 page/console errors or warnings, 0 HTTP 4xx/5xx responses, and 0 soft-locks**.

**Done when:** every bug uncovered across both layers is fixed at the root cause, covered by a deterministic regression test, and both chaos layers are green.

## Phase 4: Verify & Report

1. Run the repository's full verification suite (typecheck, lint, unit/integration tests, production build, and existing E2E/QA gates including CLS checks).
2. Report concisely:
   - **Coverage:** total seeded scripts, commands executed, browser sessions, and configuration dimensions swept.
   - **Bugs fixed:** numbered list with root cause and clickable file links.
   - **Verification:** exact commands run and pass counts.

---

## Reference: Universal Invariants & High-Yield Bug Classes

Check every applicable row during Phases 1–3:

| Bug Class | What to Assert Continuously |
|---|---|
| **Dangling active / selected pointer** | Active entity/item exists, is alive/on-board/enabled, belongs to the active owner, and is `null` outside its valid phase or after terminal state. |
| **Combat / workflow soft-lock** | Whenever a phase expects input and no sub-action is active, at least one legal action or escape hatch exists for the active user/AI. |
| **Stale modal / overlay across Undo or reload** | Undo, reset, load, and phase transitions close open dialogs/popovers and clear targeting/selection modes so stale buttons cannot fire on reverted state. |
| **Mid-action modifier & partial-budget drift** | Modifiers played mid-action (e.g. speed/range buffs mid-partial-move, filters changed mid-edit) update remaining budget/state consistently instead of applying only to future actions. |
| **Async / AI / timer races** | Timers and auto-steppers cancel on Undo, Unmount, Edit mode, and open blocking modals, and resume cleanly when dismissed. |
| **Hidden / off-board / edge-state asymmetry** | Validators, turn counters, AI candidate generators, and human UI controls agree on hidden, queued, reserve, or escaped entities. |
| **Console noise, 404s & CLS** | Zero `console.error`/`console.warn`/`pageerror`, zero failed asset fetches across all variants, finite camera/layout numbers, zero `NaN`/`undefined` text, and fixed footprints on dynamic status banners (`CLS = 0`). |
