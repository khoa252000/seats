// Shared helpers for Claude Code hooks. Hooks get one JSON object on stdin.
// Exit 0 = no decision, exit 2 = block (stderr is shown to Claude).

export async function readInput() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  try {
    return JSON.parse(raw || '{}');
  } catch {
    block("Hook could not parse its input; refusing to guess.");
  }
}

export function block(message) {
  process.stderr.write(`${message}\n`);
  process.exit(2);
}
