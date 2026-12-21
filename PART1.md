# Part 1: Written questions

## 1. Describe a time the requirements were unclear. What did you do?

On an internal hospital management showcase, I built the API and the admin web. The normal appointment flow was easy to describe: request, confirm, check in, examine, complete. The unclear part was everything outside it, such as which steps could be skipped and what should happen when someone tried. I wrote the allowed status changes as one table, which turned a vague discussion into a list people could read and correct. The backend checks every change against that table and rejects anything else, so a corrected rule means editing one place. I work the same way on client projects: I restate the requirement in my own words and get the business analyst to confirm it before I write code.

## 2. Tell us about a time AI-generated code was wrong or risky. How did you catch it and what did you do?

With AI help, I built an internal tool that runs coding agents on our projects, with a human approval step before any code changes. During testing, an "approve fix" call that should have been refused was accepted, and an agent started editing a real project. The run was cancelled, and the cause was simple: the server trusted the caller and never checked that the analysis step had found anything to fix. The server now refuses that approval, whatever the UI or an agent sends. The test itself was also a mistake, because a dangerous action should never be tried on real data. I took one rule from it: anything that must never happen has to be enforced in code, not in a prompt or a button.

## 3. What is the fastest you have shipped something real? What did you choose to skip or defer to get there?

In about two weeks I built a Shopify app that flags risky environmental claims under EU rules, and put a free public scanner online. I spent the quality effort where a mistake would hurt most: the detection rules were isolated and unit tested, and no shop content could change without review and a way to revert. I deferred multi-language support and kept AI rewriting optional, so the core worked without it. I stopped before the App Store launch, because further research showed almost no paying demand. The build was fast, but I had deferred the wrong thing: next time I would test demand before writing the code.

## 4. How do you keep quality high when AI makes it easy to produce a lot of code quickly?

I treat review as the bottleneck, not typing, so I keep each change small enough to review properly. I decide first which rules must always hold, and put tests there instead of chasing a coverage number. On my current project I set up AI agents that check work against the acceptance criteria and the backend contract, with automated tests, SonarQube and browser checks alongside them. Those agents give me findings, not approval. I also limit what they may do: a review agent once switched the Git branch and a commit landed on the wrong one, so review agents are now told never to run commands that change the repository.

## Links

- GitHub: https://github.com/khoa252000
- Portfolio: https://khoa252000.github.io
- Mooru, a tab and session manager for Chrome that I built and published: https://chromewebstore.google.com/detail/lgechmbbmhkfpmcmnfmphcbnokcmfecd
- Most of my professional work is private. Currently I am a front-end developer on a live health-learning marketplace (React, TypeScript), where I built the course builder, the program player and the referral flow.
