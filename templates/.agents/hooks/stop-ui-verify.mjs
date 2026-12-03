#!/usr/bin/env node
/**
 * Stop hook: if UI/CSS files were edited in this session without a subsequent
 * real-browser layout check (`qa:ui`, Playwright, or `ui-auditor` subagent),
 * asks the agent to verify before concluding.
 *
 * Checks `continuationActive` so it triggers at most once per turn (never loops).
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';

function readStdin() {
  return new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      data += chunk;
    });
    process.stdin.on('end', () => resolve(data));
  });
}

function isUiFile(filePath) {
  const norm = filePath.replaceAll('\\', '/');
  if (/(^|\/)(tests|test|__tests__|docs|tools|\.agents|\.gemini)\//.test(norm)) return false;
  return /\.(css|scss|html|svelte|vue|jsx|tsx)$/i.test(norm) || /\/ui\/[^/]+\.ts$/i.test(norm);
}

function hasModifiedUiFiles(cwd) {
  if (!cwd) return false;
  try {
    const out = execFileSync('git', ['-C', cwd, 'status', '--porcelain'], {
      encoding: 'utf8',
      timeout: 2000,
    });
    return out
      .split('\n')
      .map((line) => line.slice(3).trim())
      .some((file) => file && isUiFile(file));
  } catch {
    return false;
  }
}

function verifiedAfterLastUiEdit(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return true;
  try {
    const lines = fs.readFileSync(transcriptPath, 'utf8').split('\n');
    let lastUiEditLine = -1;
    let lastVerifyLine = -1;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      if (
        (line.includes('"edit_file"') ||
          line.includes('"write_file"') ||
          line.includes('"replace_file_content"')) &&
        /\.(css|scss|html|jsx|tsx|svelte|vue)"|\/ui\/[^"]+\.ts"/.test(line)
      ) {
        lastUiEditLine = i;
      }
      if (
        line.includes('qa:ui') ||
        line.includes('ui-layout-audit') ||
        line.includes('ui-auditor') ||
        line.includes('playwright')
      ) {
        lastVerifyLine = i;
      }
    }
    if (lastUiEditLine === -1) return true;
    return lastVerifyLine > lastUiEditLine;
  } catch {
    return true;
  }
}

try {
  const raw = await readStdin();
  const payload = raw ? JSON.parse(raw) : {};

  if (payload?.continuationActive || payload?.terminationReason !== 'NO_TOOL_CALL') {
    process.stdout.write('{}');
    process.exit(0);
  }

  if (!hasModifiedUiFiles(payload?.cwd) || verifiedAfterLastUiEdit(payload?.transcriptPath)) {
    process.stdout.write('{}');
    process.exit(0);
  }

  process.stdout.write(
    JSON.stringify({
      decision: 'continue',
      reason:
        'Unverified UI/CSS edits detected. Before concluding, run your real-browser layout audit (`pnpm qa:ui` or Playwright) and invoke the `ui-auditor` subagent to verify zero-CLS, alignment, and rendered screenshots.',
    }),
  );
} catch {
  process.stdout.write('{}');
}
