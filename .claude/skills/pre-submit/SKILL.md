---
name: pre-submit
description: Final check of the Seats submission against the MOVIQ brief before sending. Run as /pre-submit.
disable-model-invocation: true
---

Prepare the submission. Report results as a checklist with pass/fail and evidence.

1. **Clean-room run.** Clone the repo into a temp folder (`git clone . <tmp>/seats-check`),
   run `docker compose up --build -d` there, wait for health, open the app URL, confirm
   the seeded event page loads, then `docker compose down -v` and delete the temp folder.
   This proves "runs with one command" from what is committed, not from local leftovers.
2. **Checks.** `npm run typecheck`, `npm run lint`, `npm test` in the working copy.
3. **Audit.** Run the `submission-auditor` and `git-reviewer` (whole history) agents
   in parallel and include their findings.
4. **AI notes.** From `docs/ai-log.md`, propose the 2-3 strongest entries for README
   "AI usage notes" and show the draft. The user picks; do not invent or merge entries.
5. **Time spent.** Ask the user for the real total and fill README "Time spent".
6. **Leaks.** `git ls-files` must not contain `.env`, personal files, or anything
   outside the submission.

Stop after the report. The user commits the final README and pushes.
