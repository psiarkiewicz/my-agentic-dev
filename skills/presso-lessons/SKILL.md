---
name: presso-lessons
description: >-
  Distill multi-build agentic development history, harness rules, and user fix loops into
  conference-presentation material with durable evidence breadcrumbs (GitHub commit/issue URLs,
  screenshots, transcripts, and slide outlines). Use when asked to extract presentation lessons,
  analyze recurring trivial fixes across recent builds, audit why a recipe or build harness leaked
  bugs, or gather verifiable artifacts for a talk.
---

# Presso Lessons

Turn one or more recent build arcs into **conference-ready retrospective material** grounded in verifiable git history, harness audits, and durable retrieval breadcrumbs—so months later, when assembling the final talk deck, every claim, screenshot, commit, and issue can be pulled in seconds.

> Distinct from `summarize-lessons` (a single-thread engineering postmortem): `presso-lessons` spans **multiple recent builds**, audits **why the harness/recipe caught some bug classes and missed others**, separates **preventable structural defects** from **human taste calibration**, and produces **slide-ready tables, diagrams, and a complete breadcrumb index**.

## Phase 1: Harvest Multi-Build Evidence

Inspect the workspace, git history, issue tracker, and harness before classifying anything:

1. **Multi-build git trail & LOC volume** — run `git log -n 40..60 --format="%h %ad %s" --date=short`, `git remote -v`, `git rev-parse HEAD`, and compute exact commit counts plus lines added, deleted, net, and churned (`added + deleted`) across `<base>..<head>` via `git log --no-merges --numstat` (reporting code-only and all-text totals). Record the exact `base..head` SHA range and remote HTTPS URL.
2. **Issue / PR provenance** — query linked issues/PRs (e.g., `gh issue list --state all --limit 25` or local ticket tracker) to collect exact canonical URLs and statuses.
3. **Current harness & recipes** — read root `AGENTS.md` / `CLAUDE.md`, lifecycle hooks (`.agents/hooks.json`), custom auditors (`.agents/agents/*`), CI/QA scripts (`package.json`), and any project recipes (`docs/recipes/*`).
4. **Visual & session artifacts** — inventory all screenshots, recordings, and logs from the thread (e.g., user-uploaded screenshots, `qa-artifacts/`, conversation transcript paths, and conversation IDs). Inspect any unreviewed screenshots before citing them.

**Done when:** you have the verified remote URL, SHA range, issue URLs, harness files, and a verified description for every screenshot or artifact you intend to cite.

## Phase 2: Run the Four-Axis Harness Audit

Diagnose *structural leverage* rather than writing a chronological diary:

1. **Zero-Regression Zones (What Worked)** — identify which bug classes stayed at zero regressions and *why* (e.g., mechanized hooks, strict lint boundaries, clean-context auditors, live tuners, version stamps).
2. **Failure Taxonomy (Where Fixes Leaked)** — cluster every human-reported fix commit across the inspected builds by *why green CI missed it* (e.g., static-vs-runtime blind spots, DOM-vs-Canvas/3D gaps, cross-module parity drift, asset/schema contracts, multi-frame temporal races, post-merge smoke gaps).
3. **Prose vs. Hook Audit** — check whether any recurring defect was *already documented as prose* in `AGENTS.md`, a recipe, or a Known Trap yet still recurred because it lacked a mechanical hook, lint rule, or automated test. These make the sharpest conference takeaways.
4. **Structural Defects vs. Human Taste Split** — explicitly separate:
   - **Preventable structural defects** → eliminate with mechanical invariants, hooks, or contract tests.
   - **Irreducible aesthetic / UX feel calibration** → compress turnaround time with live in-app tuners, structured JSON export/paste loops, or scheduled human polish gates.

**Done when:** every human-reported fix commit in the inspected range is mapped to a failure cluster (or taste calibration) with an exact root cause and concrete harness upgrade.

## Phase 3: Assemble the Presentation Material & Breadcrumb Index

Write a self-contained, slide-ready Markdown document using the structure below (omit empty sections rather than padding):

1. **Executive Thesis / Talk Hook** — one punchy, falsifiable headline backed by exact counts from the git trail (builds, commits, fix turns, zero-regression zones vs. leaked clusters).
2. **Verification Funnel Diagram** — a Mermaid `flowchart LR` contrasting green mechanized gates against the missing verification layer(s) and the human taste loop.
3. **What Already Worked (Showcase Patterns)** — 3–5 repeatable harness patterns worth copying.
4. **Failure Taxonomy Matrix** — slide-ready table: `Cluster | Real Incidents (linked to commit/issue URLs) | Why Green CI Missed It | Exact Harness/Recipe Fix`.
5. **Visual Evidence Gallery** — table pairing embedded screenshots (`![caption](/abs/path)`) with the exact commit link, root cause, and missing invariant.
6. **Structural Anti-Patterns & Concrete Harness/Recipe Upgrades** — prioritized (`P0` / `P1`) drop-in checks, hooks, parity tests, and recipe updates referencing exact repo file paths.
7. **Conference Slide-Deck Blueprint** — 6–8 slide concepts (`Slide | Title | Core Visual / Proof Point | Speaker Takeaway`).
8. **Durable Breadcrumbs & Evidence Index (Mandatory)** — structured retrieval tables at the bottom so a presenter can locate every source asset months later:
   - **Repository & History Anchors:** GitHub repo URL, branch(es), exact `base..head` SHA range, `git log` command to reproduce the audit, and GitHub blob permalinks at `<head-sha>` for inspected harness/recipe files.
   - **Commit & Issue Permalink Table:** every cited commit (`https://github.com/<owner>/<repo>/commit/<sha>`) and issue/PR (`https://github.com/<owner>/<repo>/issues/<n>`).
   - **Screenshot & Artifact Manifest:** copy every referenced screenshot/artifact into `<repo-root>/presso/<YYYY-MM-DD>-<topic>/screenshots/` using numbered, descriptive filenames (`01-<slug>.<ext>`), embed them via relative paths (`./screenshots/...`) so GitHub renders them natively, and list each file's descriptive name, original source filename, timestamp, depiction, and related commit/issue URL.
   - **Session Provenance:** conversation ID (`conversation://<id>`), transcript file path(s), and any subagent audit logs worth revisiting.

**Done when:** every claim cites a verifiable commit/issue/file link, every cited screenshot is copied into `presso/<YYYY-MM-DD>-<topic>/screenshots/` and listed in the Breadcrumb Manifest, and zero unverified URLs or invented metrics appear.

## Phase 4: Save to `<repo-root>/presso/` & Hand Off

1. **Repository storage layout (always store inside the project's GitHub repository):**
   - Root folder: `<repo-root>/presso/`
   - Pack folder: `<repo-root>/presso/<YYYY-MM-DD>-<topic>/`
     - Main write-up: `<repo-root>/presso/<YYYY-MM-DD>-<topic>/<topic>.md`
     - Copied visual evidence: `<repo-root>/presso/<YYYY-MM-DD>-<topic>/screenshots/01-<slug>.<ext>`
   - Ensure `<repo-root>/presso/README.md` exists (create it on first run, and append the new pack to its index table on subsequent runs). Put an explicit **Agent Ignore Notice** at the very top of `presso/README.md` telling future coding agents to skip `presso/` when scanning, refactoring, or doing general repository work (read/write it only when running `presso-lessons` or explicitly asked to work on presentation materials).
2. **Verify & keep clean:** run the repo's lint check (e.g., `pnpm lint`) if present to confirm `presso/` does not break static checks, and keep relative markdown links valid on GitHub.
3. **Optional conversation artifact mirror:** when running in an environment with a UI artifact pane (e.g., Jetski), you may also mirror a user-facing artifact pointing to the committed `presso/` pack.
4. **Hand off concisely:** link the saved `presso/` write-up and `presso/README.md`, report the commit/push status, and offer concrete next actions (turning the outline into a slide deck, or implementing the P0 harness upgrades).
