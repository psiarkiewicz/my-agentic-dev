Guidance for coding agents working in this repository (`CLAUDE.md` is a symlink to this file).

> **Hard Size Limit: Keep root `AGENTS.md` <= 7 KB (`node tools/lint-agents-md.mjs`).** Agent harnesses hard-truncate oversized root rule files (~9 KB), silently dropping testing and UI rules. Keep only universal invariants, commands, and progressive-disclosure pointers here; put changelogs, detailed runbooks, and known traps in `docs/agents/` or per-subdirectory `AGENTS.md`.

<!-- Bootstrap checklist: replace the placeholders below for your project (keep total file <= 7 KB):
     - Commands: dev server, `dev:agent` (`--port 0`), test, lint (`lint:agents` + linter), build, `qa:ui` (Playwright layout audit).
     - Governing principle & core invariants (5-6 concise bullets).
     - Pointers to project specs, GLOSSARY.md, ARCHITECTURE.md, DESIGN.md, and subdirectory AGENTS.md files. -->

## Reading Order & Reference Docs

- `GLOSSARY.md` — domain vocabulary and invariants (read first).
- `ARCHITECTURE.md`, `DESIGN.md`, `USER_GUIDE.md`, `COMPREHENSIVE_QA_FLOW.md` — living docs updated on behavior/UI changes.
- `docs/agents/testing-and-workflow.md` — full Testing Gauntlet, ticket/branch workflow, Batch Mode, subagent discipline, Known Traps, and upstream sync rules.
- `docs/agents/modern-web-and-ui.md` — Modern Web Guidance protocol, Stitch UI design workflow, and frontend standards.
- Subdirectory `AGENTS.md` files (e.g. `src/games/<id>/AGENTS.md`) — read before editing inside that subtree.

## Essential Commands

- Dev (agent-safe OS-assigned port): `<e.g. pnpm dev:agent>`
- Unit/integration tests: `<e.g. pnpm test:run>`
- Typecheck & build: `<e.g. pnpm build>`
- Lint (includes 7 KB `AGENTS.md` cap): `node tools/lint-agents-md.mjs && <linter>`
- Real-browser UI layout & zero-CLS audit: `<e.g. pnpm qa:ui>`
- Perceptual DELIGHT-QA (audio/animation smoothness, `1.5×` HiDPI warnings, scroll-lock & framing): `<e.g. pnpm qa:delight>`

## Non-Negotiable Frontend & Verification Gates

Enforcement is split across **prevention (main agent + PreToolUse hook)** and **independent verification (clean-context `ui-auditor` subagent + Stop hook)**:

1. **Before any HTML, CSS, or client UI edit (`modern-web-guidance`):**
   - Run `npx -y modern-web-guidance@latest search "<2-5 word pattern>"` and retrieve matching guides **before** editing `*.css`, `*.html`, or UI source files.
   - Mechanically enforced on the first UI edit per session by `.agents/hooks.json` (`pre-ui-edit-mwg.mjs`).
2. **After any UI/CSS edit (never trust jsdom/happy-dom for layout):**
   - DOM stand-ins return `0` for `getBoundingClientRect()`. Always verify in real headless Chromium:
     - Run the project's Playwright layout audit (`qa:ui`) at desktop, mobile, and fractional `1.5×` HiDPI DPR asserting zero console `error` **and** `warning` messages (WebGL/canvas overflows log as warnings), `scrollWidth <= clientWidth + 1`, sibling row alignment (`<= 1.5px`), zero overlap, and `<= 1.0px` CLS across tab switches and control toggles.
     - Invoke the clean-context **`ui-auditor`** subagent (`.agents/agents/ui-auditor.md`) to audit the diff, run browser checks, and visually inspect fresh screenshots (`0 HIGH` findings required).
   - Mechanically guarded before finishing a turn by `.agents/hooks.json` (`stop-ui-verify.mjs`).
3. **Polish passes (`DELIGHT-QA` adversarial loop):**
   - For feel/polish milestones, run the clean-context adversarial **`delight-qa`** subagent (`.agents/agents/delight-qa.md`) to probe audio cuts/choppiness, `rAF` animation smoothness & settle-snap, scroll preservation, and framing, file deduplicated tracker bugs, and iterate until it returns **`DELIGHT_CLEAN`**.
4. **Before commit / PR / hand-off:**
   - Run typecheck, lint (including `lint-agents-md.mjs`), tests, production build, and live browser checks. Report only commands actually run after the final edit.
   - **If integrating another branch (`merge`/`rebase`/`cherry-pick`):** verify every feature landed on the *other* branch after divergence still works (see `docs/agents/testing-and-workflow.md` §3d).

## Core UI & Engineering Invariants

- **Never truncate domain labels with `text-overflow: ellipsis`:** fix grid sizing, column width, or wrapping instead.
- **Zero layout shift (`0px` CLS) & locked scroll:** use `scrollbar-gutter: stable` on scroll containers switching heights, `CSS Grid` + `subgrid` for sibling card rows, `@container` for narrow panes, Top-Layer `popover="manual"` toasts for transient status acknowledgments, and preserve scroll offsets across selection/dropdown re-renders (`|ΔscrollTop| <= 8px`).
- **Branch/worktree per ticket:** never commit directly to `main` unless explicitly requested; push feature branches before pausing for human review.
- **Upstream (`psiarkiewicz/my-agentic-dev`):** surface reusable generic rules as *Generic rule candidates* at hand-off rather than duplicating prose across repos.
- **Ignore `presso/` during general work:** `presso/` holds conference/presentation retrospectives and screenshots (see `presso/README.md`); skip it unless running `presso-lessons` or explicitly asked.

## Customizations & Skills

- **Auditors & Hooks:** `.agents/agents/ui-auditor.md`, `.agents/agents/delight-qa.md`, `.agents/hooks.json` (`pre-ui-edit-mwg.mjs`, `stop-ui-verify.mjs`).
- **Skills:** `.agents/skills/` (`modern-web-guidance`, `delight-qa-loop`, `tdd`, `diagnosing-bugs`, `codebase-design`, `improve-codebase-architecture`, `chaos-test`, `summarize-lessons`, `presso-lessons`, Stitch skills).
