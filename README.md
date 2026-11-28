# System Design All You Need

A free, open-source course on Low-Level Design (LLD) and High-Level Design (HLD). You don't just read about each pattern, problem and component here. You build it as runnable code in **Java and C#**, run it, then break it on purpose to see what fails.

- **179 lessons in 12 phases.** OOP and SOLID, design patterns, concurrency, LLD problems, HLD fundamentals, building blocks, data at scale, microservices, HLD case studies, interview practice and designing AI systems. The full list is in [ROADMAP.md](ROADMAP.md).
- **Two languages, one design.** Every lesson has a Java and a C# version with the same classes, the same tests and the same output. Pick the one you interview in, or compare the two.
- **Code you can trust.** The snippets in each lesson are pulled from source files that CI builds and tests on every change.
- **No cloud account needed.** Every lesson runs on your laptop. Lessons with several services use Docker Compose.

## Prerequisites

| Tool | Version |
| --- | --- |
| JDK | 25 |
| .NET SDK | 10 |
| Docker + Compose | current (HLD lessons with services) |
| Node.js | 20+ (only to build the website) |

Gradle comes with the repo as a wrapper (`./gradlew`), so you don't need to install it.

## Quick start

```bash
git clone https://github.com/Zackstar23/system-design-all-you-need.git
cd system-design-all-you-need

# Run and test one lesson in each language
./gradlew :p00-01-how-this-course-works:run
./gradlew :p00-01-how-this-course-works:test
dotnet run --project phases/00-start-here/01-how-this-course-works/code/csharp/src
dotnet test phases/00-start-here/01-how-this-course-works/code/csharp/tests

# Test everything
./gradlew test
dotnet test SystemDesign.slnx
```

## How a lesson is laid out

```text
phases/<NN-phase>/<NN-lesson>/
  docs/en.md      the lesson
  quiz.json       six questions: before, during and after
  code/java/      Gradle subproject with JUnit 5 tests
  code/csharp/    src/ and tests/ projects with xUnit tests
  compose.yaml    HLD lessons that run several services
  break-it/       scripts for the Break It exercise
```

Each lesson follows the same order: the problem, the concept, building it step by step, running it, breaking it, the interview angle, then exercises.

## The website

The lessons are also published as a static website. To build it and preview it locally:

```bash
cd site
npm install
npm run build
npm run preview
```

## Contributing

Corrections, new lessons and site improvements are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first. [CLAUDE.md](CLAUDE.md) is the full lesson contract and style guide.

## License

[MIT](LICENSE) © 2026 Puranjay Mahapatra
