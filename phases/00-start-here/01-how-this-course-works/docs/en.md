---
title: How this course works
phase: 0
lesson: 1
type: learn
track: both
flagship: false
prerequisites: []
time_minutes: 15
---

# How this course works

> You learn a design by building it, running it and breaking it, not by reading about it.

## Learning Objectives

- Describe the 12 phases and where the LLD and HLD tracks meet.
- Follow the loop every lesson uses: problem, concept, build, run, break, interview.
- Find a lesson's Java and C# code, then run its entry point and tests.
- Spot a boundary bug by breaking code on purpose and reading the failing tests.
- Plan a study schedule with the planner you build in this lesson.

## The Problem

Most system design prep is reading. You read that consistent hashing "moves fewer keys" and nod. Then in the interview you can't say how many keys move, or why. Reading builds recognition, but interviews test recall and reasoning under follow-up questions.

This course has one rule to fix that: every idea is code you run. In this first lesson the code is small, a study planner that splits the roadmap into days that fit your time budget. It takes two minutes to read, and it has a real edge case for you to break.

Requirements for the planner:

- Input: lessons in roadmap order, each with a length in minutes, and a daily budget in minutes.
- Output: numbered days, each holding lessons whose total stays within the budget.
- A lesson is never split across days. A lesson longer than the budget gets a day to itself.
- Lessons are never reordered, because prerequisites must come first.
- A budget or lesson length of zero or less is rejected.

## The Concept

### The map

The course has 179 lessons in 12 phases:

- **Phases 1 to 4 are the LLD track:** classes, patterns and concurrency, then interview problems such as a vending machine or BookMyShow.
- **Phases 5 to 9 are the HLD track:** fundamentals first, then building blocks you write yourself (a rate limiter, a consistent hash ring, a small message queue), then case studies built from those blocks.
- **Phase 10** is interview practice.
- **Phase 11** applies everything to AI systems.

```mermaid
flowchart LR
    P0[0 Start here] --> P1[1 OOP and SOLID] --> P2[2 Design patterns] --> P3[3 Concurrency] --> P4[4 LLD problems]
    P0 --> P5[5 HLD fundamentals] --> P6[6 Building blocks] --> P7[7 Data at scale] --> P8[8 Microservices] --> P9[9 HLD case studies]
    P4 --> P10[10 Interview mode]
    P9 --> P10
    P9 --> P11[11 AI systems]
```

You can follow one track on its own. If you take the HLD track, don't skip Phase 6: the Phase 9 case studies reuse its components.

### The lesson loop

Every lesson has the same sections in the same order:

```mermaid
flowchart LR
    A[The Problem] --> B[The Concept] --> C[Build It] --> D[Run It] --> E[Break It] --> F[Interview Angle] --> G[Exercises]
    E -. fix and rerun .-> D
```

| Section | What it gives you |
| --- | --- |
| The Problem | Why the topic matters, with requirements |
| The Concept | The intuition and diagrams, before any code |
| Build It | The code, simplest version first, Java and C# side by side |
| Run It | The commands and the exact output to expect |
| Break It | A failure to cause on purpose, and what to watch for |
| Interview Angle | How it's asked, the follow-ups and a 2-minute answer |
| Exercises | One easy, one medium and one hard extension |

### Two languages, one design

Each lesson's `code/java` and `code/csharp` folders hold the same classes and the same tests, with mirrored names, and both print the same output. Pick the language you interview in. Read the other one when you want to see how each language handles the same idea, such as `Optional` against nullable types, or `ExecutorService` against `Task`.

### Quizzes

Each lesson has six questions: one before you start, to show what you already know, three checks during the lesson, and two interview-style questions at the end. Your answers and progress are saved only in your own browser.

## Build It

### Step 1: a lesson with a length

The smallest piece is a lesson: a title and a positive number of minutes. Both versions check the values in the constructor, so an invalid lesson can never exist.

<!-- snippet: java/Lesson.java#lesson -->
<!-- snippet: csharp/Lesson.cs#lesson -->

Java checks the values in a compact record constructor. C# uses a positional record whose property initializers throw on bad values. The rule is the same, and each version uses its own language's idiom.

### Step 2: fill days greedily

Walk through the lessons in order, keeping a running total for today. If the next lesson would take today over the budget, and today already has a lesson in it, close today and start a new day. Then add the lesson.

<!-- snippet: java/StudyPlanner.java#plan -->
<!-- snippet: csharp/StudyPlanner.cs#plan -->

The "today already has a lesson" check is what lets a 45-minute lesson land in a 30-minute day. An empty day always accepts the next lesson, so the planner never drops a lesson or gets stuck on one.

The trade-off is that filling in order doesn't always use the fewest days. With a 30-minute budget and lessons of 20, 20, 10 and 10 minutes, the greedy planner needs 3 days: [20], [20, 10] and [10]. Reordering them as [20, 10] and [20, 10] would need only 2. But reordering can put a lesson before its prerequisites, so the planner accepts the extra day.

## Run It

```bash
./gradlew :p00-01-how-this-course-works:run
./gradlew :p00-01-how-this-course-works:test
dotnet run --project phases/00-start-here/01-how-this-course-works/code/csharp/src
dotnet test phases/00-start-here/01-how-this-course-works/code/csharp/tests
```

Both entry points print:

```text
Study plan: 3 lessons, 35 minutes a day
Day 1 (35 min): How this course works, Environment setup
Day 2 (15 min): UML class and sequence diagrams in 15 minutes
Total: 2 days, 50 minutes
```

Both test suites run the same 7 tests, and all 7 should pass.

## Break It

In `StudyPlanner.java` or `StudyPlanner.cs`, change `>` to `>=` in the overflow check. Then run the tests again.

Two tests fail in both languages: `lessonsThatFitExactlyShareOneDay` and `keepsRoadmapOrderInsteadOfPacking`. The planner now closes a day whenever a lesson would fill it exactly, so 15 + 20 minutes in a 35-minute day becomes two days. Run the entry point and Phase 0 now takes 3 days instead of 2.

This is an off-by-one error at a boundary, the most common bug in any kind of limit: rate limiters, connection pools, cache sizes. The tests that caught it are the ones that sit exactly on the boundary, and every lesson in this course has at least one. Change `>=` back to `>` before moving on.

## Interview Angle

Nobody will ask you to design a study planner, but interviewers always grade the habits this lesson practises.

- **How it's asked:** "Design X." An LLD round expects classes and working code in 45 to 90 minutes. An HLD round expects a diagram, numbers and trade-offs in about 45 minutes.
- **Follow-ups:** "What happens at the limit?", "What if the input is empty?", "Why not pack the days more tightly?"
- **Common mistakes:** coding before stating requirements, testing only the happy path, and naming a trade-off without saying what it costs.
- **2-minute answer, as practice:** "I walk the lessons in roadmap order and fill each day greedily. Before adding a lesson, I check whether it would take today over the budget. If it would, and today isn't empty, I start a new day. An empty day always takes the next lesson, so a lesson longer than the budget gets its own day instead of being dropped. It runs in O(n) and keeps prerequisites in order. The cost is that it can use more days than optimal packing. Lessons of 20, 20, 10 and 10 minutes in 30-minute days take three days instead of two. I accept that because reordering would break prerequisites."

## Exercises

1. **Easy:** Add a maximum number of lessons per day to the planner, with a test for it in both languages.
2. **Medium:** Let each day have its own budget, for example 90 minutes at weekends and 30 on weekdays. Change the planner's input to support that, and keep every existing test passing.
3. **Hard:** Lessons have prerequisites, listed in their frontmatter. Write a planner that may reorder lessons to use fewer days but never schedules a lesson before its prerequisites. Compare its day count with the greedy planner's across the whole roadmap.

## Key Terms

| Term | What people say | What it actually means |
| --- | --- | --- |
| LLD | "Class design" | Designing the classes, interfaces and interactions inside one program, usually with working code. |
| HLD | "Boxes and arrows" | Designing a system of services, storage and networks, with numbers for load, latency and cost. |
| Greedy algorithm | "Just take the next one" | An algorithm that makes the best local choice at each step and never revisits it. It's fast but not always optimal. |
| Off-by-one | "A typo" | A boundary error where a comparison or count is wrong by exactly one, such as `>=` instead of `>`. |
| Snippet include | "Copy-pasted code" | A marker in a lesson that pulls a named region from a tested source file, so the docs can't drift from the code. |

## Further Reading

- [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/)
- [xUnit.net documentation](https://xunit.net/)
- [Gradle User Manual](https://docs.gradle.org/current/userguide/userguide.html)
- [JEP 395: Records](https://openjdk.org/jeps/395)
- [Mermaid documentation](https://mermaid.js.org/)
