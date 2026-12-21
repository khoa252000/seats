// PostToolUse(Edit|Write|MultiEdit): format the edited file with the project's Prettier.
// Silent no-op until dependencies are installed or for file types Prettier doesn't handle.
import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { readInput } from './lib.mjs';

const input = await readInput();
const file = String(input?.tool_input?.file_path ?? '');
const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const prettier = path.join(projectDir, 'node_modules', 'prettier', 'bin', 'prettier.cjs');

if (!file || !existsSync(prettier) || !/\.(ts|tsx|js|mjs|cjs|json|css|md|ya?ml)$/.test(file)) {
  process.exit(0);
}
spawnSync(process.execPath, [prettier, '--write', '--log-level', 'warn', file], {
  cwd: projectDir,
  stdio: ['ignore', 'ignore', 'inherit'],
});
process.exit(0); // formatting problems never block the edit
