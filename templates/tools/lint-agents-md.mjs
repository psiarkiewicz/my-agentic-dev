#!/usr/bin/env node
/**
 * Enforces a strict 7 KB (7,168 byte) cap on root `AGENTS.md`.
 *
 * Agent harnesses truncate oversized root rule files (~9 KB cutoff), silently
 * dropping later testing and modern-web-guidance rules. Keep root `AGENTS.md`
 * compact and move detailed runbooks, changelogs, and traps into `docs/agents/`,
 * per-directory `AGENTS.md`, or `.agents/skills/`.
 *
 * Wire into package.json:
 *   "lint:agents": "node tools/lint-agents-md.mjs"
 */

import fs from 'node:fs';
import path from 'node:path';

const MAX_BYTES = 7 * 1024; // 7,168 bytes
const target = path.resolve(process.cwd(), process.argv[2] ?? 'AGENTS.md');

if (!fs.existsSync(target)) {
  console.error(`[lint:agents] FAIL: ${target} not found.`);
  process.exit(1);
}

const bytes = fs.statSync(target).size;
const kb = (bytes / 1024).toFixed(2);
const maxKb = (MAX_BYTES / 1024).toFixed(0);

if (bytes > MAX_BYTES) {
  console.error(
    `[lint:agents] FAIL: ${path.basename(target)} is ${bytes} bytes (${kb} KB), exceeding the ${MAX_BYTES} byte (${maxKb} KB) limit by ${bytes - MAX_BYTES} bytes.\n` +
      `Move verbose history, runbooks, or traps into docs/agents/ or .agents/skills/ so root instructions are never silently truncated.`,
  );
  process.exit(1);
}

console.log(
  `[lint:agents] PASS: ${path.basename(target)} is ${bytes} bytes (${kb} KB / ${maxKb} KB limit; ${MAX_BYTES - bytes} bytes headroom).`,
);
