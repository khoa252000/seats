// Stop: if TypeScript files changed, typecheck before Claude says it is done.
// Exit 2 sends the errors back so Claude fixes them. Runs at most once per stop.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { readInput, block } from './lib.mjs';

const input = await readInput();
if (input?.stop_hook_active) process.exit(0); // already continuing because of this hook

const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const tsc = path.join(projectDir, 'node_modules', 'typescript', 'bin', 'tsc');
if (!existsSync(tsc) || !existsSync(path.join(projectDir, 'tsconfig.json'))) process.exit(0);

// -uall lists files inside new folders; without it Git prints only `?? src/`.
const status = spawnSync('git', ['status', '--porcelain', '-uall'], { cwd: projectDir, encoding: 'utf8' });
const changedTs = (status.stdout || '').split('\n').some((l) => /\.(ts|tsx)$/.test(l.trim()));
if (!changedTs) process.exit(0);

const run = spawnSync(process.execPath, [tsc, '--noEmit', '--pretty', 'false'], {
  cwd: projectDir,
  encoding: 'utf8',
  timeout: 120_000,
});
if (run.status === 0) process.exit(0);

const out = `${run.stdout || ''}${run.stderr || ''}`.trim().split('\n');
const shown = out.slice(0, 30).join('\n');
const more = out.length > 30 ? `\n...and ${out.length - 30} more lines` : '';
block(`Typecheck failed. Fix these before finishing:\n${shown}${more}`);
