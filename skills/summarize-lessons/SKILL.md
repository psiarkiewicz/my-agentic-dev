---
name: summarize-lessons
description: >-
  Synthesize a coding job, debugging session, testing/QA pass, refactor, experiment, or
  multi-step thread into a structured detailed lessons readout (`LESSON-YYYYMMDD-<TOPIC>.md`).
  Use when asked to summarize lessons, write a postmortem or retrospective, capture takeaways
  from the thread, or record root causes, metrics, and workflow improvements.
---

# Summarize Lessons

Distill the work done in the current thread—coding, debugging, testing/QA, refactoring, or experimentation—into a self-contained, evidence-backed technical lessons readout saved as a structured Markdown document.

## Phase 1: Gather Evidence

Collect concrete facts from the thread and workspace before drafting:

1. **Thread history** — original goal, constraints, key decisions, pivots, dead ends, user corrections, subagent/tool runs, and where time or retries went.
2. **Code & repository artifacts** — `git log` / `git diff` for the work, touched files/modules, exact `file:line` traces, and any doc/ADR/spec updates.
3. **Verification & measurements** — exact commands run and results (typecheck, lint, unit/integration/E2E/chaos tests, browser QA passes, Lighthouse/profiler metrics, benchmarks, timings, or token/cost telemetry if captured).
4. **Prior lessons** — scan the target lessons directory for existing `LESSON-*.md` files so the new readout matches house style and builds on prior findings without duplicating them.

**Done when:** every claim, metric, bug, and outcome you plan to include is backed by a verified command output, diff, `file:line` trace, or thread event.

## Phase 2: Diagnose Root Causes & Discrepancies

Explain *why* outcomes happened rather than merely narrating a chronological log:

1. **Static vs. runtime gaps** — identify every case where compile-time checks, lint, mocks, or unit tests passed while real runtime, integration, or browser execution failed, and trace the exact `file:line` cause.
2. **Root-cause classification** — attribute each failure or surprise to its true source:
   - **Code / architecture bug** (broken invariant, state/lifecycle race, contract mismatch).
   - **Test / harness blind spot** (missing coverage, mocked-away seam, environment difference).
   - **Tooling / dependency / platform quirk** (bundler, framework, browser, or external API behavior).
   - **Workflow / agentic friction** (context saturation, spec ambiguity, poor task decomposition, repeated failed lookups).
3. **High-leverage wins vs. dead ends** — separate practices that caught bugs early or accelerated delivery from approaches that burned time without payoff.

**Done when:** each major bug, surprise, or metric delta has a concrete root cause and a clear lesson attached.

## Phase 3: Author the Structured Readout

Write a self-contained, scannable Markdown report using the structure below. Adapt tables and subsections to fit the actual job (omit sections that genuinely have no data rather than padding with filler):

```markdown
# <Descriptive Title of the Work & Core Takeaway>

- **Date**: <YYYY-MM-DD>
- **Repository / Workspace**: `<repo-or-path>`
- **Scope**: <Tickets, branch, PR/commits, or task summary>
- **Environment / Stack**: <Key languages, frameworks, tools, or models/agents used>
- **Related Artifacts**: <Links to relevant commits, reports, QA flows, specs, or PRs>

---

## Executive Summary

<One concise paragraph framing what was done, how it was verified, and the final outcome.>

1. **<Headline Lesson 1>** — <Concrete metric, failure mode, or outcome.>
2. **<Headline Lesson 2>** — <Concrete metric, failure mode, or outcome.>
3. **<Headline Lesson 3>** — <Concrete metric, failure mode, or outcome.>

---

## Part 1: Scope, Goal & Verification Approach

### 1.1 What Was Built, Tested, or Investigated
<Brief summary or table of components, tasks, variants, or hypotheses covered.>

### 1.2 How It Was Verified
<Exact verification layers used—e.g., static checks, unit/integration suites, chaos/fuzzing, live browser QA, benchmarks—and what each gate measured.>

---

## Part 2: Quantitative & Operational Readout

<Structured tables adapted to the job: before/after metrics, pass/fail QA or test matrices, files/subsystems changed, experiment comparisons, timings, or retry/friction counts.>

---

## Part 3: Deep Dives — Root Causes, Discrepancies & Key Findings

*(Group by theme, stage, or bug class. Include exact `file:line` references and minimal code/diff snippets where they clarify the mechanism.)*

### 3.1 <Finding / Failure Mode / Discrepancy Title>
- **Symptom:** <What was observed.>
- **Root Cause:** <Exact mechanism at `path/to/file:line`.>
- **Why Earlier Checks Missed It:** <Static vs. runtime gap or missing invariant.>
- **Resolution / Takeaway:** <What fixed it and what prevents recurrence.>

### 3.2 <What Worked Well (Repeatable Patterns)>
<Concrete techniques, architectures, or workflow choices that paid off and should be reused.>

---

## Part 4: Actionable Lessons & Follow-Ups

### 1. Codebase & Architecture
<Concrete invariants to enforce, traps to document, seams to deepen, or follow-up tickets.>

### 2. Testing & Verification
<Regression tests added or needed, harness improvements, and runtime checks to pair with static gates.>

### 3. Workflow, Tooling & Agent Rules
<Task decomposition, debugging sequence, skill/prompt improvements, and candidate `AGENTS.md` Known Traps or generic rules.>
```

**Done when:** the document covers all four parts with grounded metrics, exact `file:line` traces for technical findings, and concrete actionable follow-ups.

## Phase 4: Save & Hand Off

1. **Choose destination path** (in priority order):
   - Use the exact path or filename if the user specified one.
   - Reuse an existing lessons directory in the repo (`docs/lessons/`, `lessons/`, or `.scratch/lessons/`) if present.
   - Otherwise default to `docs/lessons/LESSON-YYYYMMDD-<TOPIC>.md` (or `.scratch/lessons/LESSON-YYYYMMDD-<TOPIC>.md` when the user asks to keep it local/untracked).
2. **Filename format** — `LESSON-YYYYMMDD-<TOPIC>.md` using today's date and a 1–3 word uppercase kebab-case slug (e.g., `LESSON-20261130-AUTH-REFACTOR.md`, `LESSON-20261130-BROWSER-QA.md`).
3. **Write and report** — save the file, then reply in chat with a brief summary of the headline lessons, a clickable `file://` link to the saved readout, and any immediate follow-up candidates (such as `AGENTS.md` Known Traps or tickets).

**Done when:** the readout file is written to disk and linked in the final response.
