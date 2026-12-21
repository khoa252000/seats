---
name: ship-slice
description: Build one vertical slice of Seats end to end (test first, implement, verify, review, commit). Run as /ship-slice <what to build>.
argument-hint: "[slice, e.g. sign-up with waitlist]"
disable-model-invocation: true
---

Ship this slice: $ARGUMENTS

Follow these steps in order. Stop and ask the user when a step reveals an open product
question; do not guess silently.

1. **Restate.** In 3-5 lines: what the slice does, which invariants from CLAUDE.md it
   touches, and any new assumption. Add new assumptions to README "Assumptions" now.
2. **Plan small.** List the files you will touch. More than ~6 files or ~300 changed lines
   means the slice is too big: propose a split and wait.
3. **Test first** for every invariant the slice touches (use skill `seats-domain`, file
   `testing.md`). Run the tests and confirm they fail for the right reason.
4. **Implement** in `src/server` first, then the Server Action and the page.
   Domain code never imports from `src/app`.
5. **Verify.** Run `npm run typecheck`, `npm run lint`, `npm test`. Paste the summary lines.
   Fix failures; never skip, `.only`, or loosen a test to get green.
6. **Review.** For changes in `src/server` or `prisma`, run the `concurrency-reviewer` agent.
   For anything taking user input or showing data, run the `security-reviewer` agent.
   Run them in parallel. Fix real findings; for findings you reject, say why in one line.
7. **Commit.** Run the `git-reviewer` agent on the pending change. Apply its split and
   message suggestions, show the user `git diff --stat` and the final message(s), then
   commit after they agree. Never push.
8. **Log, only if it matters.** If something in this slice meets the bar in the `ai-log`
   skill, name it in one line and let the user decide whether to run `/ai-log`.
   If nothing does, skip this step without asking.
