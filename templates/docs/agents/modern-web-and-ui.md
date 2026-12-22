# Modern Web Guidance, UI Design & Browser Verification

> Extracted from root `AGENTS.md` so root stays under the 7 KB prompt truncation cap (`lint-agents-md.mjs`).

## Modern Web Guidance Protocol (Mandatory for Frontend Work)

This repository strictly adheres to modern web standards via the `modern-web-guidance` skill. Training weights contain obsolete patterns; do not code HTML/CSS/DOM APIs from memory.

### Action Pre-Condition (Strict Trigger)
You **MUST** execute a `modern-web-guidance` search or retrieve **BEFORE** creating or modifying:
- Any UI component or custom element
- Any stylesheet (`*.css`)
- Any form controls, input elements, focus management, dialogs, popovers, or DOM event handlers

**Crucial: This applies to ALL phases, including BUG FIXES and TWEAKS.**
Never treat bug fixes or small component edits as "exempt plumbing". If a bug involves input focus, dropdowns, form state, layout wrapping, or scrolling, run `modern-web-guidance search "<specific topic>"` before authoring the fix.

### Modern Web Feel by Default
Every web UI built from this template ships smooth, responsive, and polished by default — never as an afterthought:
- **View & screen transitions**: animate same-document view, screen, and tab changes with `document.startViewTransition` (directional types, interrupt-safe `skipTransition()`, post-update focus routing) and opt static entry pages into MPA `@view-transition { navigation: auto; }`. Keep transition mechanics reusable in shared UI infrastructure while letting each app or theme supply its own personality and pacing.
- **Tactile micro-interactions**: give every interactive control (buttons, cards, tabs, nav items, form controls) smooth compositor-only (`opacity`, `transform`) hover highlights, crisp press-in feedback, clear `:focus-visible` rings, and sliding anchored tab indicators (CSS Anchor Positioning with static-border fallback) — strictly `CLS = 0` and faithful to `DESIGN.md`.
- **Animated overlays & entrances**: animate `<dialog>` modals, drawers, popovers, and tooltips on entry and exit with `@starting-style`, `transition-behavior: allow-discrete`, and `overlay` (with cross-browser exit fallback), plus subtle staggered list/card entrances (`sibling-index()` with fallback) where they aid scanability.
- **Contrast-safe themed headers & brisk repetitive overlays**: clamp dynamic accent/owner modal headers with CSS Color 4 relative color syntax (`oklch(from var(--accent) min(l, 0.42) min(c, 0.16) h)` with a `color-mix()` fallback) so white header text holds `>= 4.5:1` WCAG AA contrast across arbitrary palettes, keep full-bleed header negative margins tied to the card's `--modal-pad` token (zero mobile bleed), keep repetitive core-loop overlays crisp (`<= 650 ms`), and commit multi-axis pointer drags to a single axis per click-drag.
- **Accessible motion control**: respect `prefers-reduced-motion` by default and expose a persisted **UI Motion** preference (`System` displaying the browser's live default, `Full`, `Reduced`, `Off`) so users can opt into full motion on remote-desktop/reduced-OS environments or turn motion off cleanly.

### Execution Commands
- **Search**:
  ```sh
  npx modern-web-guidance@latest search "<action-oriented query>"
  ```
- **Retrieve**:
  ```sh
  npx modern-web-guidance@latest retrieve "<guide-id>"
  ```
- **Sandboxed environments**: When outbound network access is blocked (`E403` / offline), pass `--offline` (`npx --offline modern-web-guidance@latest ...`) to run from the local `~/.npm/_npx` cache, falling back to an unsandboxed call only if the cache is cold.

## UI Design with Stitch

Visual design is settled in [Stitch](https://stitch.withgoogle.com) before it is coded, so layout and look are tuned on a canvas instead of through code churn. The Stitch MCP server provides the tools (`create_project`, `generate_screen_from_text`, `edit_screens`, `generate_variants`, `get_screen`, `list_screens`, `upload_design_md`, `create_design_system_from_design_md`, `apply_design_system`), and the `stitch-skills` skills (`generate-design`, `manage-design-system`, `code-to-design`, `extract-design-md`, `design-md`, `enhance-prompt`, `upload-to-stitch`) give the workflows. Load the matching skill before calling its tools.

**When**: new screens, redesigns, navigation or layout changes, and any ticket whose look the user has not yet seen. Copy edits, bug fixes and changes that keep the layout skip Stitch, but still follow `DESIGN.md`.

**One up-front design checkpoint**: approve the design once, before the first UI ticket, in its own design ticket or batch: the user OKs `DESIGN.md` (palette, fonts, roundness) and picks every planned screen in Stitch. After that, agents implement and verify against those screens unattended (gauntlet steps 3 and 3a), without stopping for per-screen approval. A ticket that needs a screen nobody has approved yet goes back to the user before it is built.

**Workflow**:
1. **Design system first**: `DESIGN.md` at the repo root is the source of truth for tokens; the Stitch design system mirrors it. If either is missing, create `DESIGN.md` (`manage-design-system`, or `extract-design-md` / `code-to-design` for an existing app; Stitch skills default to `.stitch/DESIGN.md`, so pass the root path), then upload it and run `create_design_system_from_design_md`. Show the user the palette, fonts and roundness and get their OK before uploading.
2. **Generate and iterate on the canvas**: enhance the prompt first (`enhance-prompt`). Generation prompts describe layout, content and structure only, because the project's design system already supplies colours, fonts and roundness and repeating them conflicts. Use `edit_screens` and `generate_variants` until the user picks a screen. Show the user each tool's text description and suggestions.
3. **Record the decision**: the ticket gets a `Source:` line with the Stitch project and screen IDs, and `DESIGN.md` records the project ID. Agreed token changes go into `DESIGN.md` first, then into Stitch.
4. **Implement from the screen, not the export**: treat the screen's HTML and screenshot (`get_screen`) as a visual reference. Rebuild it in the repo's own components, tokens and platform features under the Modern Web Guidance Protocol. Exported markup (CDN styles, utility soup, absolute layouts) is never pasted in.
5. **Verify against the screen**: gauntlet step 3 compares the running app with the Stitch screenshot.
6. **Keep them in sync**: when implementation changes the visual language, update `DESIGN.md` in the same ticket and re-apply it to the Stitch project, so the next design round starts from what shipped.

If the Stitch MCP tools are not available, say so and point the user at the Stitch setup in the my-agentic-dev README. Don't design UI from memory as a silent fallback.
