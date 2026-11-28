# CLAUDE.md — System Design All You Need

Operating manual for Claude Code and contributors. Read it fully before changing anything.

## What this repo is

A free, open-source course that teaches Low-Level Design (LLD) and High-Level Design (HLD) by building every pattern, problem and component as runnable code in **both Java and C#**, then running it and breaking it on purpose.

- The lessons are the product. The website is a renderer for them.
- `ROADMAP.md` is the source of truth for phases, lesson order and folder slugs. Never invent a lesson or slug that isn't in it; propose a ROADMAP change instead.
- Maintainer: Puranjay Mahapatra (GitHub: Zackstar23). License: MIT.

Structural model: the repo layout, lesson contract and quiz format are modelled on `rohitg00/ai-engineering-from-scratch` (study it for conventions). All content, code and wording here must be original. Never copy text or code from that repo or from any other course.

## Non-negotiables

1. **Both languages, always.** Every lesson with code ships a Java and a C# implementation of the same design, with equivalent tests. A lesson is not done until both build and pass.
2. **Same behaviour, idiomatic code.** Java and C# versions have the same classes and responsibilities, the same test cases (mirrored names) and the same console output, so the docs show one "expected output" block. Use each language's idioms (records, `Optional` vs nullable, `ExecutorService` vs `Task`, `BlockingQueue` vs `Channel`), not a line-by-line transliteration.
3. **Docs show tested code.** Code in `docs/en.md` comes from the real source files through snippet includes (see below), never hand-copied. CI fails if an include points at a missing region.
4. **Runnable from a clean clone** with only JDK 25, .NET 10 SDK and Docker installed.
5. **Diagrams are Mermaid only.** No ASCII or box-drawing art.
6. **Every fenced code block has a language tag:** `java`, `csharp`, `bash`, `console`, `text`, `json`, `yaml`, `mermaid`.

## Toolchain

| Tool | Version | Used for |
| --- | --- | --- |
| JDK | 25 (LTS) | Java lessons |
| Gradle | wrapper in repo (`./gradlew`) | Java build and tests (JUnit 5) |
| .NET SDK | 10 (LTS) | C# lessons, xUnit tests |
| Docker + Compose | current | HLD lessons that run multiple services |
| Node.js | 20+ | Site build only |

Dependency allowlist (stdlib first; anything else needs a reason in the PR):

- **Java:** JDK stdlib, JUnit 5, AssertJ. HLD service lessons may use the JDK `HttpServer` / `java.net.http` before any framework. Spring Boot is allowed only in Phase 8 and Phase 9 lessons where the lesson is about a framework concern, and must be explained.
- **C#:** BCL, xUnit with plain `Assert` (no assertion libraries). ASP.NET Core minimal APIs allowed for HLD services. Polly only in the resilience lesson, after building the pattern by hand.
- **Infra (HLD):** Redis, PostgreSQL, nginx images in Docker Compose when the lesson needs them. No cloud accounts required.

## Repo layout

```text
phases/
  NN-phase-slug/
    NN-lesson-slug/
      docs/en.md                 # the lesson
      quiz.json                  # 6 questions
      code/
        java/                    # Gradle subproject (auto-included)
          src/main/java/dev/sdayn/<lesson>/...
          src/test/java/dev/sdayn/<lesson>/...
        csharp/
          src/<Lesson>.csproj + *.cs
          tests/<Lesson>.Tests.csproj + *.cs
      compose.yaml               # HLD lessons with services only
      break-it/                  # scripts for the Break It exercise (HLD/concurrency)
site/                            # static site generator (Node) + assets
scripts/                         # validators and helpers
settings.gradle.kts              # auto-includes every phases/*/*/code/java
SystemDesign.slnx                # includes every phases/*/*/code/csharp project
ROADMAP.md  README.md  CONTRIBUTING.md  LICENSE
```

- Java package: `dev.sdayn.p<NN>.<lessonslug>` with hyphens removed (e.g. `dev.sdayn.p06.consistenthashing`). Gradle project name: `p06-06-consistent-hashing`.
- C# namespace: `Sdayn.P06.ConsistentHashing`. Project: `P06.ConsistentHashing.csproj`, tests `P06.ConsistentHashing.Tests.csproj`.
- Every lesson with code has an entry point (`Main.java` / `Program.cs`) that prints a short demo matching the doc's expected output.

Run commands (put them in every lesson's Run It section):

```bash
./gradlew :p06-06-consistent-hashing:run
./gradlew :p06-06-consistent-hashing:test
dotnet run --project phases/06-building-blocks/06-consistent-hashing/code/csharp/src
dotnet test phases/06-building-blocks/06-consistent-hashing/code/csharp/tests
docker compose -f phases/09-hld-case-studies/01-url-shortener/compose.yaml up
```

## Lesson contract

### docs/en.md

```markdown
---
title: Consistent Hashing
phase: 6
lesson: 6
type: build            # build | learn | case-study | interview
track: hld             # lld | hld | both
flagship: true
prerequisites: [phases/06-building-blocks/02-load-balancer]
time_minutes: 45
---

# Consistent Hashing

> One-line hook: the idea that should stick.

## Learning Objectives
- 4 to 6 bullets starting with a verb

## The Problem
Concrete scenario where not knowing this hurts. Requirements list for design lessons.

## The Concept
Intuition first, one or more Mermaid diagrams, no code yet.

## Build It
Step by step, simplest version first. Each step shows Java and C# as a tabbed pair:

<!-- snippet: java/HashRing.java#addNode -->
<!-- snippet: csharp/HashRing.cs#addNode -->

## Run It
Commands for both languages, then one `text` block with the expected output.

## Break It
A failure to trigger and what to observe (required for HLD, concurrency and booking lessons; optional elsewhere).

## Interview Angle
How it's asked, the follow-ups, common mistakes, a 2-minute verbal answer.

## Exercises
1. Easy  2. Medium  3. Hard

## Key Terms
| Term | What people say | What it actually means |

## Further Reading
Canonical sources only: papers, RFCs, official docs, well-known engineering blogs.
```

Section rules by type:

- `learn` lessons (e.g. CAP theorem) still need code: a small simulation or calculator with tests.
- LLD problem lessons add a **Requirements** list, a **Class Diagram** (Mermaid `classDiagram`) and an **Extensions** section (follow-ups interviewers ask, e.g. "add concurrency", "add a new vehicle type").
- HLD case studies add **Estimates** (a table), **API**, **Data Model**, **High-Level Design** (Mermaid), **Deep Dives**, and a scaled-down runnable version in `compose.yaml` built from Phase 6 components.
- Design-pattern lessons add **Where You've Already Seen It** with one Java and one .NET example.

### Snippet includes

Mark regions in source and pull them into docs:

```java
// region addNode
public void addNode(String node) { ... }
// endregion
```

```csharp
#region addNode
public void AddNode(string node) { ... }
#endregion
```

The site build replaces each pair of `<!-- snippet: ... -->` lines with a Java/C# tab group. `scripts/check-snippets` fails CI on missing regions.

### quiz.json

```json
{
  "lesson": "06-consistent-hashing",
  "title": "Consistent Hashing",
  "questions": [
    {"stage": "pre",   "question": "...", "options": ["a", "b", "c", "d"], "correct": 0, "explanation": "..."},
    {"stage": "check", "question": "...", "options": ["a", "b", "c", "d"], "correct": 2, "explanation": "..."},
    {"stage": "check", "question": "...", "options": ["a", "b", "c", "d"], "correct": 1, "explanation": "..."},
    {"stage": "check", "question": "...", "options": ["a", "b", "c", "d"], "correct": 3, "explanation": "..."},
    {"stage": "post",  "question": "...", "options": ["a", "b", "c", "d"], "correct": 1, "explanation": "..."},
    {"stage": "post",  "question": "...", "options": ["a", "b", "c", "d"], "correct": 0, "explanation": "..."}
  ]
}
```

Exactly 6 questions: 1 pre, 3 check, 2 post. `correct` is zero-indexed. Spread correct answers across positions and keep options similar in length so the longest option isn't a giveaway.

Quiz rules (a reader should answer each question in one read, in under 30 seconds):

- **Pre** is a warm-up the reader can guess at before reading anything. Start it with "Warm-up, just guess:". Never ask about an algorithm, term or number the lesson hasn't introduced yet.
- **Check** questions test one idea the lesson states plainly. If a question needs arithmetic, use the same numbers as a worked example in the lesson.
- **Post** questions are interview-style ("an interviewer asks...", "what breaks if..."), but still about one idea.
- Questions are one or two short sentences. Options are short phrases, ideally under 40 characters.
- No trick wording, no double negatives, no "all of the above".
- Explanations are at most two short sentences: why the right answer is right.

### Definition of done (per lesson)

- [ ] Folder and slug match `ROADMAP.md`
- [ ] `docs/en.md` has frontmatter and every required section for its type
- [ ] Java builds, tests pass (at least 5 tests; concurrency lessons include a multi-threaded test)
- [ ] C# builds, tests pass, same test cases
- [ ] Entry points print the expected output shown in the doc
- [ ] All snippet includes resolve
- [ ] `quiz.json` valid
- [ ] HLD: `compose.yaml` comes up and the Break It script works
- [ ] `ROADMAP.md` status set to `done`

## Website

Static site, no backend, modelled on the reference course but simpler.

- **Generator:** a Node script in `site/build.js` reads `ROADMAP.md`, every `docs/en.md`, `quiz.json` and the lesson's code files, and writes a static site to `site/dist/`.
- **Pages are pre-rendered** at clean URLs: `/`, `/roadmap`, `/phase/<phase-slug>`, `/learn/<phase-slug>/<lesson-slug>`. No client-side fetching of lessons and no GitHub API calls at runtime: lesson code is bundled at build time.
- **Lesson page:** rendered Markdown, Mermaid diagrams, Java/C# tabs that remember the reader's choice, a "View full code" file browser for both languages, copy buttons, and the quiz rendered from `quiz.json` with instant feedback.
- **Progress:** stored in `localStorage` only (completed lessons, quiz scores, language preference). Wrap every storage call in try/catch.
- **Libraries:** `marked` (Markdown), `shiki` (syntax highlighting at build time), `mermaid` (client), `pagefind` (search). Nothing else without a reason.
- **Design:** clean, readable, dark and light themes, fast. Lesson pages work without JavaScript except for tabs, quiz and search.
- **Hosting:** GitHub Pages, deployed by GitHub Actions on push to `main`. Custom domain added later through a `CNAME` file.

## CI (GitHub Actions)

- `ci.yml` on every PR and push: `./gradlew test`, `dotnet test SystemDesign.slnx`, `node scripts/validate.js` (frontmatter, required sections, quiz schema, snippet regions, ROADMAP slugs, both languages present), site build.
- `deploy.yml` on push to `main`: build the site and deploy to GitHub Pages.
- Never commit generated output (`site/dist/`, `build/`, `bin/`, `obj/`).

## Commits and PRs

- Conventional commits, subject 72 characters or fewer: `feat(p06/06): consistent hashing`, `fix(site): quiz scoring`, `docs(p02/09): decorator examples`.
- Size commits by judgment: one logical step per commit, not one giant dump.
- Each PR touches one lesson or one site feature where possible.

## Build order

Follow `ROADMAP.md`, but ship in this order:

1. Repo scaffolding: Gradle multi-project, `.slnx`, validators, CI, site generator with one sample lesson.
2. v0.1: Phase 0, then Phase 6 lessons 06 (consistent hashing), 07 (rate limiter service) and 04 (cache server, with LRU/LFU).
3. Phase 1 and Phase 2.
4. Phase 3, then Phase 4 flagships: Vending machine, BookMyShow, Splitwise.
5. Remaining Phase 6, then Phase 5.
6. Phase 9 flagships: URL shortener, News feed, WhatsApp.
7. Everything else, flagships before the rest of each family.

Write each flagship completely before the variants in its family; variants reuse its structure and link back to it.

## Writing style for lessons

Write for a reader who is new to the topic and reading on a phone. If they have to read a paragraph twice, rewrite it.

- **Short sentences.** Aim for under 20 words. One idea per sentence, two to three sentences per paragraph.
- **Everyday words.** Say "fits" not "overflows", "uses" not "utilises". Use a technical term only after explaining it in plain words, and add it to Key Terms.
- **Example before rule.** Show a small worked example with real numbers first, then state the general rule.
- **Walk through algorithms step by step** in a table (one row per step: input, state, decision, result) before showing the code. Then point out which code variable matches which table column.
- **One topic per lesson.** Don't mix a course overview with a new algorithm without a clear heading between them.
- **Concrete numbers.** "A 3-node ring moves about a third of keys" beats "moves some keys".
- **Why before how.** Every design choice states the trade-off it accepts: what you gain and what it costs.
- **Use tables and lists for structure,** prose for reasoning. Bold the one sentence per section the reader must remember.
- **Break It shows the broken output,** not just "tests fail", so the reader sees the effect without running anything.
- **The 2-minute interview answer is under 80 words** and sounds like something a person would say out loud.
- No filler, no hype, no emoji.
- Code is self-explanatory; comments only where intent isn't obvious from names.
