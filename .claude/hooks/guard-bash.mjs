// PreToolUse(Bash|PowerShell): block commands that lose work, rewrite history or pull the
// wrong tool version. A safety net against accidents, not a sandbox.
import { readInput, block } from './lib.mjs';

const input = await readInput();
const raw = String(input?.tool_input?.command ?? '');

// Commit messages may mention blocked commands. Drop quoted -m text, but keep double quotes
// that contain a substitution, because the shell would run it.
const cmd = raw.replace(/(\s(?:-m|--message)[=\s]?)("[^"`$]*"|'[^']*')/g, '$1""');

const git = String.raw`\bgit(?:\s+-[cC]\s+\S+)*\s+`;
const args = String.raw`[^\n;&|]*`;
const gitRule = (rest) => new RegExp(git + rest);

const rules = [
  [gitRule(`push\\b${args}\\s(--force\\b|--force-with-lease\\b|-f\\b|\\+\\S)`), 'Force push is not allowed. The user pushes.'],
  [gitRule(`reset\\b${args}\\s--hard\\b`), 'git reset --hard discards work. Ask the user instead.'],
  [gitRule(`clean\\b${args}\\s(--force\\b|-[a-zA-Z]*f)`), 'git clean -f deletes untracked files. Ask the user instead.'],
  [gitRule(`checkout\\b${args}\\s\\.\\/?(?=\\s|$|[;&|])`), 'Discarding all changes is not allowed. Ask the user.'],
  // `git restore --staged .` only unstages, so it stays allowed.
  [gitRule(`restore\\b(?!${args}\\s--staged\\b(?!${args}\\s--worktree\\b))${args}\\s\\.\\/?(?=\\s|$|[;&|])`), 'Discarding all changes is not allowed. Ask the user.'],
  [gitRule(`branch\\b${args}\\s-D\\b`), 'Deleting branches is not allowed. Ask the user.'],
  [gitRule('(rebase|filter-branch|filter-repo)\\b'), 'History rewriting is not allowed in this repo.'],
  [gitRule(`commit\\b${args}\\s--no-verify\\b`), 'Do not skip git hooks.'],
  [gitRule(`commit\\b${args}\\s--amend\\b`), 'Do not amend; make a new commit so history stays readable.'],
  [/\bprisma@latest\b/, 'prisma@latest is the Prisma 8 RC. Use the local `npx prisma` (v7).'],
  [/\$queryRawUnsafe|\$executeRawUnsafe/, 'Unsafe raw SQL is not allowed; use the tagged-template $queryRaw.'],
  [/\bdocker\s+(system|volume)\s+prune\b/, 'Pruning Docker affects other projects. Ask the user.'],
  [/(>\s*["']?|\b(tee|sed\s+-i|Set-Content|Add-Content|Out-File)\b[^\n;&|]*[\s"'])(\S*[\\/])?PART1\.md\b/i,
    'Only the user edits PART1.md. Suggest changes in chat.'],
];

for (const [pattern, reason] of rules) {
  if (pattern.test(cmd)) block(`Blocked by .claude/hooks/guard-bash.mjs: ${reason}`);
}

// Recursive deletes: every target must be a build folder.
const BUILD_DIR = /^(\.[\\/])?(node_modules|\.next|coverage|dist|tmp|\.turbo)([\\/]|$)/;
const DELETE = /^(rm|rmdir|rd|del|ri|remove-item)$/i;
const isRecursive = (t) => /^--recursive$/.test(t) || /^-rec(u|ur|urs|urse)?$/i.test(t) || /^-(?=[a-z]{1,4}$)[a-z]*r/i.test(t);

for (const segment of cmd.split(/[\n;&|]+/)) {
  const tokens = segment.trim().split(/\s+/).map((t) => t.replace(/^["']|["']$/g, ''));
  const at = tokens.findIndex((t, i) => DELETE.test(t) && tokens[i - 1] !== 'git');
  if (at === -1) continue;
  const rest = tokens.slice(at + 1);
  if (!rest.some(isRecursive)) continue;
  const targets = rest.filter(
    (t, i) => t && !t.startsWith('-') && !/^\d?>/.test(t) && !/^-(ErrorAction|EA)$/i.test(rest[i - 1] ?? ''),
  );
  if (targets.length === 0 || targets.some((t) => !BUILD_DIR.test(t) || t.includes('..'))) {
    block('Blocked by .claude/hooks/guard-bash.mjs: Recursive delete is limited to build folders (node_modules, .next, coverage, dist).');
  }
}
process.exit(0);
