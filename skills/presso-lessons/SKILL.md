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

1. **Multi-build git trail** — run `git log -n 40..60 --format="%h %ad %s" --date=short` (and `git remote -v` + `git rev-parse HEAD`) to span the current build plus the preceding 2–3 build arcs. Record the exact `base..head` SHA range and remote HTTPS URL.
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
   - **Screenshot & Artifact Manifest:** every screenshot filename, timestamp/turn, what it depicts, related commit/issue URL, and exact local path, plus a copy-pasteable shell snippet to archive all referenced screenshots and the Markdown doc into a durable folder (e.g., `~/presso-assets/<repo>-<YYYY-MM>/`).
   - **Session Provenance:** conversation ID (`conversation://<id>`), transcript file path(s), and any subagent audit logs worth revisiting.

**Done when:** every claim cites a verifiable commit/issue/file link, every cited screenshot exists in the Breadcrumb Manifest with its exact path, and zero unverified URLs or invented metrics appear.

## Phase 4: Save & Hand Off

1. **Destination path:**
   - Use the user's requested path if given.
   - When writing a Jetski conversation artifact, write `<artifact-dir>/presso-lessons-<YYYYMMDD>-<topic>.md` with `UserFacing: true`.
   - When saving inside a repository, write `docs/lessons/PRESSO-YYYYMMDD-<TOPIC>.md` (or `.scratch/presso/` if kept local/untracked).
2. **Hand off concisely:** link the generated file (paired with the Interactive Artifacts link when applicable), note where screenshots/breadcrumbs are indexed, and offer concrete next actions (archiving screenshots to a durable talk folder, exporting a slide deck, or implementing the P0 harness upgrades).
