// PreToolUse(Edit|Write|MultiEdit): keep Claude out of secrets and files only the user edits.
import path from 'node:path';
import { readInput, block } from './lib.mjs';

const input = await readInput();
const file = String(input?.tool_input?.file_path ?? '');
if (!file) process.exit(0);

const projectDir = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
const rel = path.relative(projectDir, path.resolve(projectDir, file)).split(path.sep).join('/');
const base = path.basename(rel);

if (rel.startsWith('..')) block(`Blocked: ${file} is outside the project.`);
if (/^\.env(\..*)?$/i.test(base) && base !== '.env.example') {
  block('Blocked: .env files hold secrets. Edit .env.example and tell the user what to set.');
}
// Lower-cased because Windows and macOS file systems ignore case.
if (rel.toLowerCase() === 'part1.md') block('Blocked: only the user edits PART1.md. Suggest changes in chat.');
if (rel.toLowerCase().startsWith('.git/')) block('Blocked: do not edit the .git folder.');
if (rel.startsWith('prisma/migrations/') && /migration_lock\.toml$/.test(rel)) {
  block('Blocked: migration_lock.toml is managed by Prisma.');
}
process.exit(0);
