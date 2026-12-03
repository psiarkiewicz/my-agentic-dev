#!/usr/bin/env node
/**
 * PreToolUse hook: enforces consulting `modern-web-guidance` before the first
 * UI/CSS/HTML edit in a session. Fast (<50ms), zero prompt tokens when idle.
 */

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
  if (!filePath || typeof filePath !== 'string') return false;
  const norm = filePath.replaceAll('\\', '/');
  if (/(^|\/)(tests|test|__tests__|docs|tools|\.agents|\.gemini)\//.test(norm)) return false;
  if (/\.(css|scss|html|svelte|vue|jsx|tsx)$/i.test(norm)) return true;
  if (/\/ui\/[^/]+\.ts$/i.test(norm)) return true;
  return false;
}

function transcriptHasMwg(transcriptPath) {
  if (!transcriptPath || !fs.existsSync(transcriptPath)) return false;
  try {
    return fs.readFileSync(transcriptPath, 'utf8').includes('modern-web-guidance');
  } catch {
    return false;
  }
}

try {
  const raw = await readStdin();
  const payload = raw ? JSON.parse(raw) : {};
  const args = payload?.toolCall?.args ?? {};
  const targetPath = args.Path ?? args.TargetFile ?? args.path ?? args.targetFile ?? '';

  if (!isUiFile(targetPath) || transcriptHasMwg(payload?.transcriptPath)) {
    process.stdout.write(JSON.stringify({ decision: 'allow' }));
    process.exit(0);
  }

  process.stdout.write(
    JSON.stringify({
      decision: 'deny',
      reason:
        'UI/CSS edit blocked: consult `modern-web-guidance` FIRST in this session (`npx -y modern-web-guidance@latest search "<2-5 word UI pattern>"` and retrieve matching guides), then retry this edit.',
    }),
  );
} catch {
  process.stdout.write(JSON.stringify({ decision: 'allow' }));
}
