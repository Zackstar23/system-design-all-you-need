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

- Phase 6, lesson 06: Consistent hashing (flagship: stop after opening its PR and wait for review).

## Open questions

- PRs can't be opened or merged from the working machine yet: the GitHub CLI (`gh`) isn't installed and there's no API token. Branches are pushed and CI results are read from the public API; the maintainer opens and merges PRs until `gh` is set up.

## Log

| Date | Lesson | PR | Notes |
| --- | --- | --- | --- |
| 2026-11-28 | p00/01 How this course works | #1, #3 | Sample lesson from scaffolding; rewritten for the new writing and quiz rules in #3. |
| 2026-11-28 | p00/02 Environment setup | [branch](https://github.com/Zackstar23/system-design-all-you-need/compare/main...lesson/p00-02-environment-setup?expand=1) | Setup checker that parses tool versions and compares them numerically. Break It: compare as text. CI green. Waiting for a PR to be opened. |
| 2026-11-28 | p00/03 UML class and sequence diagrams in 15 minutes | [branch](https://github.com/Zackstar23/system-design-all-you-need/compare/main...lesson/p00-03-uml-class-and-sequence-diagrams-in-15-minutes?expand=1) | Coffee-shop checkout whose trace output matches the sequence diagram. Break It: drop the defensive copy behind the composition diamond. Stacked on the p00/02 branch. |
