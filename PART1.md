# Part 1: Written questions

## 1. Describe a time the requirements were unclear. What did you do?

On an internal hospital management showcase, I built the API and the admin web. The normal appointment flow was easy to describe: request, confirm, check in, examine, complete. The unclear part was everything outside it, such as which steps could be skipped and what should happen when someone tried. I wrote every allowed status change into one table, so the open questions became a short list that anyone can read and correct. The backend checks each change against that table and rejects anything else, so when a rule changes, the fix is in one place. On client projects I do the same in words: I restate the requirement and get the business analyst to confirm it.

## 2. Tell us about a time AI-generated code was wrong or risky. How did you catch it and what did you do?

With AI help, I built an internal tool that runs coding agents on our projects, with a human approval step before any code changes. A test showed that the approval step could be bypassed: an "approve fix" call that should have been refused was accepted, and an agent started editing a real project. The run was cancelled, and the cause was simple: the server trusted the caller and never checked that the analysis step had found anything to fix. The server now refuses that approval, whatever the UI or an agent sends. The test was also a mistake in itself, because a dangerous action should never be tried on a real project. My rule since then: anything that must never happen is enforced in code, not in a prompt or a button.

## 3. What is the fastest you have shipped something real? What did you choose to skip or defer to get there?

In about two weeks I built a Shopify app that flags risky environmental claims under EU rules, and put a free public scanner online. I spent the quality effort where a mistake would hurt a shop owner most: the detection rules were isolated and unit tested, and no shop content could change without review and a way to revert. I deferred multi-language support and kept AI rewriting optional, so the core worked without it. I stopped before the App Store launch, because further research showed almost no paying demand. The build was fast, but I had deferred the wrong thing: next time I would test demand before writing the code.

## 4. How do you keep quality high when AI makes it easy to produce a lot of code quickly?

AI makes writing code cheap, so I put the effort into proving that it is right. In Seats, the project rules require proof that the concurrency tests can fail: with the row lock removed, all 20 people got one of the 5 seats, so we know those tests protect something. On my most recent work project I set up AI agents that check changes against the acceptance criteria and the backend contract, alongside automated tests, SonarQube and browser checks. Those agents give me findings, not approval. I also limit what they may do: a review agent once switched the Git branch and a commit landed on the wrong one, so review agents are now told never to run commands that change the repository.

## Links

- GitHub: https://github.com/khoa252000
- Portfolio: https://khoa252000.github.io
- Mooru, a tab and session manager for Chrome that I built and published: https://chromewebstore.google.com/detail/lgechmbbmhkfpmcmnfmphcbnokcmfecd
- Most of my professional work is private. Most recently I was a front-end developer on a live health-learning marketplace (React, TypeScript), where I built the course builder, the program player and the referral flow.
