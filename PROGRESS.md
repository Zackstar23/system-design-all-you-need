# Progress

Handoff file between work sessions. At the start of a session, read CLAUDE.md, ROADMAP.md and this file, then continue with **Next up**.

## Build order

Set by the maintainer. ROADMAP.md says what each lesson is; this says what to write next.

1. Phase 0: lessons 02, 03
2. Phase 6 flagships: 06 consistent hashing, 07 rate limiter service, then 04 cache server
3. Phase 1 (all), then Phase 2 (all)
4. Phase 3 (all)
5. Phase 4: lesson 01, then every flagship, then the rest of each family
6. Phase 6: everything remaining
7. Phase 5 (all)
8. Phase 9: flagships first (URL shortener, News feed, WhatsApp, then the others), then the rest
9. Phase 7, Phase 8, Phase 10, Phase 11

## Workflow per lesson

1. Branch `lesson/pNN-MM-slug` from an up-to-date `main`.
2. Write docs, Java, C#, tests and quiz (plus `compose.yaml` and `break-it/` for HLD lessons).
3. Run `node scripts/validate.js`, `node scripts/check-snippets.js`, `./gradlew test`, `dotnet test SystemDesign.slnx`, `node scripts/check-output.js` and the site build.
4. Self-review against "Writing style" and "Quiz rules" in CLAUDE.md, reading as a beginner on a phone.
5. Mark the lesson `done` in ROADMAP.md and add a row to the log below.
6. Push and open a PR.
7. Flagships and the first lesson of each phase: stop and wait for review. Other lessons: merge once CI is green, then continue.

## Next up

- Waiting for review of the consistent hashing flagship PR.
- After it's approved: Phase 6, lesson 07, Rate limiter service (flagship, first lesson with `compose.yaml`; stop after opening its PR).

## Open questions

- None right now. (`gh` is installed and signed in, so PRs are opened and merged from the working machine.)

## Log

| Date | Lesson | PR | Notes |
| --- | --- | --- | --- |
| 2026-11-28 | p00/01 How this course works | #1, #3 | Sample lesson from scaffolding; rewritten for the new writing and quiz rules in #3. |
| 2026-11-28 | p00/02 Environment setup | #4 | Setup checker that parses tool versions and compares them numerically. Break It: compare as text. Merged. |
| 2026-11-28 | p00/03 UML class and sequence diagrams in 15 minutes | #5 | Coffee-shop checkout whose trace output matches the sequence diagram. Break It: drop the defensive copy behind the composition diamond. Merged. |
| 2026-11-28 | p06/06 Consistent hashing (flagship) | PR_LINK | In-process hash ring with virtual nodes and a modulo baseline; SHA-256 positions match across Java and C#. Break It script runs 1 virtual node per server. Decision: in-process, no compose.yaml (agreed with the maintainer). Waiting for review. |
