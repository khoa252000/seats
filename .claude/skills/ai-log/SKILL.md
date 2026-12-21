---
name: ai-log
description: Record a real moment where the user rejected, corrected or verified AI output, for the README's AI usage notes. Run as /ai-log <what happened>.
argument-hint: "[what the AI suggested and what you did instead]"
disable-model-invocation: true
---

Add one entry to `docs/ai-log.md` (create it with a `# AI usage log` heading if missing).

What the user said happened: $ARGUMENTS

## What is worth logging
Log a moment only if it is real, specific and at least one of these is true:
- the AI output would have broken an invariant, lost data or exposed private data;
- the user chose a different design and can say why;
- a check (test, manual run, docs) proved an AI claim wrong.

Skip typos, formatting, naming, style preferences and routine retries. Aim for 3-5 entries
in the whole project; the README needs 2-3. If a moment does not meet the bar, say so in
one line and let the user decide: their choice wins.

Rules:
- Use only what the user said. If a field below is missing, ask one short question.
  Never fill a gap with a plausible story. This log goes into a job application.
- Keep the user's meaning; tidy the English only.
- Link the commit or file if one exists (`git log --oneline -5` to find it).

Entry format:

```markdown
## <date> - <short title>
- **AI suggested:** ...
- **Problem:** why it was wrong, risky or not good enough
- **What I did instead:** ...
- **How I checked:** test, manual check, docs, ... (if any)
- **Ref:** commit or file
```

Then show the entry to the user. Do not edit the README; `/pre-submit` picks the best 2-3.
