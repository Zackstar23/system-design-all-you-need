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

> You learn a design by building it, running it and breaking it, not just by reading about it.

## Learning Objectives

- Name the two tracks of the course: LLD and HLD.
- List the sections every lesson has, in order.
- Run a lesson's code and tests in Java or C#.
- Break a small program on purpose and see the tests catch it.
- Explain one simple design choice and what it costs.

## The Problem

Most system design prep is reading. You read "consistent hashing moves fewer keys" and it makes sense. Then an interviewer asks "how many keys move, and why?" and you get stuck.

Reading helps you recognise an idea. Interviews ask you to explain it and defend it. To do that, you need to have built it.

So this course has one rule: **every idea is code you run.** This first lesson shows you how the course is laid out, then lets you try that rule on a tiny program.

## The Concept

### What you'll learn

The course has 179 lessons in 12 phases, split into two tracks.

| Track | Phases | What it covers | Example |
| --- | --- | --- | --- |
| LLD (Low-Level Design) | 1 to 4 | Classes and code inside one program | Design a vending machine |
| HLD (High-Level Design) | 5 to 9 | Many servers working together | Design WhatsApp |

Phase 0 (this one) is the start for both. Phase 10 is interview practice. Phase 11 applies everything to AI systems.

```mermaid
flowchart LR
    P0[0 Start here] --> LLD[1 to 4: LLD track]
    P0 --> HLD[5 to 9: HLD track]
    LLD --> P10[10 Interview mode]
    HLD --> P10
    HLD --> P11[11 AI systems]
```

You can take just one track. If you take HLD, don't skip Phase 6: the case studies in Phase 9 are built from the parts you make there.

### How every lesson is laid out

Every lesson has the same sections, in the same order, so you always know where you are.

| Section | What you do there |
| --- | --- |
| The Problem | See why the topic matters |
| The Concept | Understand the idea, with diagrams, before any code |
| Build It | Read the code, built up step by step |
| Run It | Run it and compare with the expected output |
| Break It | Change one thing so it fails, and see what happens |
| Interview Angle | Learn how it's asked, and a short answer to practise |
| Exercises | Try three extensions: easy, medium, hard |

There are short quiz questions along the way: one at the start, three in the middle and two at the end. The first one is just a warm-up: guess, then find out.

### Java and C#

Every lesson has both a Java version and a C# version. They have the same classes, the same tests and print the same output. Use the toggle at the top of the page to pick the language you interview in.

### The tiny program in this lesson: a study planner

To practise "build, run, break", this lesson uses a small program. You give it:

- a list of lessons, each with a length in minutes, and
- how many minutes you can study per day.

It tells you which lessons to do on which day.

The rules are simple:

1. Keep lessons in roadmap order. Earlier lessons teach things later ones need.
2. Never split a lesson across two days.
3. Never go over the daily minutes, unless one lesson alone is longer than that. Then it gets a day to itself.

**How it decides.** It takes lessons one at a time. If the next lesson fits in today's remaining time, it goes in today. If it doesn't fit, today is finished and the lesson starts a new day.

Here it is with **35 minutes a day** and Phase 0's three lessons:

| Lesson | Minutes | Today so far | Fits in 35? | Goes to |
| --- | --- | --- | --- | --- |
| How this course works | 15 | 0 | 0 + 15 = 15, yes | Day 1 |
| Environment setup | 20 | 15 | 15 + 20 = 35, yes | Day 1 |
| UML diagrams | 15 | 35 | 35 + 15 = 50, no | Day 2 |

Notice the second row: 35 is exactly the limit, and that still counts as fitting. Remember that row, because you'll break it later.

**The trade-off.** Sticking to roadmap order sometimes uses an extra day. With 30 minutes a day and lessons of 20, 20, 10 and 10 minutes:

| Lesson | Today so far | Fits in 30? | Goes to |
| --- | --- | --- | --- |
| 20 min | 0 | yes (20) | Day 1 |
| 20 min | 20 | no (40) | Day 2 |
| 10 min | 20 | yes (30) | Day 2 |
| 10 min | 30 | no (40) | Day 3 |

That's 3 days. If you shuffled the lessons into (20 + 10) and (20 + 10), you'd need only 2. But shuffling could put a lesson before the one it depends on, so the planner accepts the extra day. Every design choice in this course is like this: you gain something and you pay for it.

## Build It

### Step 1: a lesson

A lesson is just a title and a number of minutes. The minutes must be more than zero, so the code refuses to create a lesson with 0 or negative minutes.

<!-- snippet: java/Lesson.java#lesson -->
<!-- snippet: csharp/Lesson.cs#lesson -->

### Step 2: the planner

This is the "how it decides" rule from above, in code. Read it next to the table:

- `usedToday` is the "Today so far" column.
- `overflows` is the "Fits?" column, flipped: it's `true` when the lesson does **not** fit.
- `!today.isEmpty()` (in C#, `today.Count > 0`) handles the long-lesson rule: an empty day always takes the next lesson, even a long one. Without this, a lesson longer than the daily minutes could never be placed anywhere.

<!-- snippet: java/StudyPlanner.java#plan -->
<!-- snippet: csharp/StudyPlanner.cs#plan -->

## Run It

Run it in your language:

```bash
./gradlew :p00-01-how-this-course-works:run
dotnet run --project phases/00-start-here/01-how-this-course-works/code/csharp/src
```

You should see the same plan as the first table:

```text
Study plan: 3 lessons, 35 minutes a day
Day 1 (35 min): How this course works, Environment setup
Day 2 (15 min): UML class and sequence diagrams in 15 minutes
Total: 2 days, 50 minutes
```

Then run the tests. All 7 should pass:

```bash
./gradlew :p00-01-how-this-course-works:test
dotnet test phases/00-start-here/01-how-this-course-works/code/csharp/tests
```

## Break It

Open `StudyPlanner.java` or `StudyPlanner.cs` and find the line that sets `overflows`. Change `>` to `>=`. Now "exactly 35 minutes" counts as **not** fitting.

Run the program again. Environment setup now moves to its own day, and the plan takes 3 days instead of 2:

```text
Day 1 (15 min): How this course works
Day 2 (20 min): Environment setup
Day 3 (15 min): UML class and sequence diagrams in 15 minutes
```

Run the tests. Two fail: `lessonsThatFitExactlyShareOneDay` and `keepsRoadmapOrderInsteadOfPacking`. They test the exact-limit case, the second row of the first table.

This kind of mistake is called an **off-by-one bug**: the code is wrong only at the exact edge. It's the most common bug in anything with a limit, like rate limiters, caches and connection pools. That's why every lesson in this course tests the edges.

Change `>=` back to `>` before you move on.

## Interview Angle

Nobody will ask you to design a study planner. But interviewers check three habits in every question, and this lesson practised all of them:

1. **Say the rules before you code.** You listed three rules for the planner before writing it.
2. **Test the edges.** "Exactly 35 minutes" was the edge, and it caught a real bug.
3. **Name your trade-off.** Keeping order costs an extra day sometimes, and you can say why that's worth it.

Practise saying this out loud in under a minute:

> "I go through the lessons in order. If the next one fits in today's remaining time, it goes in today. Otherwise I start a new day. An empty day always takes the next lesson, so a long lesson still gets placed. This keeps lessons in order, but it can use an extra day compared with shuffling them. I accept that, because order matters more than saving a day."

## Exercises

1. **Easy:** Add a limit on the number of lessons per day, say 2. Add a test for it in both languages.
2. **Medium:** Let weekends have a different budget from weekdays, for example 90 minutes on weekends and 30 on weekdays. Keep all existing tests passing.
3. **Hard:** Let the planner reorder lessons to use fewer days, but never put a lesson before one it depends on. Compare the day count with the simple planner.

## Key Terms

| Term | What people say | What it actually means |
| --- | --- | --- |
| LLD | "Class design" | Designing the classes and code inside one program. |
| HLD | "Boxes and arrows" | Designing many servers, databases and networks working together, with numbers. |
| Trade-off | "Pros and cons" | What you gain from a choice, and what it costs you. |
| Off-by-one bug | "A typo" | Code that's wrong only at the exact edge, like using `>=` where you meant `>`. |
| Greedy | "Take the next one" | Making the best choice for right now and never going back to change it. Fast and simple, but not always the best overall. |

## Further Reading

- [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/): the Java test framework used in this course
- [xUnit.net documentation](https://xunit.net/): the C# test framework used in this course
- [Mermaid documentation](https://mermaid.js.org/): the tool that draws the diagrams in these lessons
