# Contributing

Thanks for helping. This file covers how to make a change and get it merged. [CLAUDE.md](CLAUDE.md) holds the full lesson contract and style guide, so read it before you write a lesson.

## Ground rules

- **ROADMAP.md is the source of truth.** Only write lessons that are listed there, using the folder slug given. If you want to add or rename a lesson, open an issue or PR that changes `ROADMAP.md` first.
- **Both languages, always.** A lesson with code needs a Java version and a C# version with the same classes, mirrored test names and the same console output.
- **Original work only.** Don't copy text or code from other courses, books or blog posts. Linking to them under Further Reading is fine.
- **Mermaid for diagrams.** No ASCII art, no images of diagrams.
- **Tag every code block** with its language: `java`, `csharp`, `bash`, `console`, `text`, `json`, `yaml` or `mermaid`.
- **Dependencies:** use the standard library first. CLAUDE.md lists what is allowed, and anything else needs a reason in the PR.

## Setup

Install JDK 25, the .NET 10 SDK, Docker, and Node.js 20 or later. Then check that everything builds:

```bash
./gradlew test
dotnet test SystemDesign.slnx
node scripts/validate.js
```

## Adding a lesson

1. Find the lesson in `ROADMAP.md` and create its folder at exactly that path.
2. Copy the structure of an existing lesson: `docs/en.md`, `quiz.json`, `code/java/` and `code/csharp/`.
3. Name things by convention. For `phases/06-building-blocks/06-consistent-hashing`:

   | Thing | Name |
   | --- | --- |
   | Java package | `dev.sdayn.p06.consistenthashing` |
   | Gradle project | `p06-06-consistent-hashing` (you don't need to register it) |
   | C# namespace | `Sdayn.P06.ConsistentHashing` |
   | C# projects | `P06.ConsistentHashing.csproj`, `P06.ConsistentHashing.Tests.csproj` |

4. Mark the regions you want to show in the docs with `// region name` ... `// endregion` in Java and `#region name` ... `#endregion` in C#. Then put a pair of include lines in `docs/en.md`:

   ```text
   <!-- snippet: java/HashRing.java#addNode -->
   <!-- snippet: csharp/HashRing.cs#addNode -->
   ```

5. Add the C# projects to the solution:

   ```bash
   dotnet sln SystemDesign.slnx add phases/<phase>/<lesson>/code/csharp/src/<Name>.csproj
   dotnet sln SystemDesign.slnx add phases/<phase>/<lesson>/code/csharp/tests/<Name>.Tests.csproj
   ```

6. Write `quiz.json` with exactly six questions: 1 `pre`, 3 `check` and 2 `post`.
7. Run the full check below, then set the lesson's status in `ROADMAP.md` to `done`.

## Before you open a PR

```bash
./gradlew test
dotnet test SystemDesign.slnx
node scripts/validate.js
cd site && npm run build
```

CI runs the same checks. `scripts/validate.js` checks frontmatter, required sections, the quiz format, snippet regions, ROADMAP slugs and that both languages are present.

## Commits and PRs

- Use conventional commits with a subject of 72 characters or fewer, for example `feat(p06/06): consistent hashing`, `fix(site): quiz scoring` or `docs(p02/09): decorator examples`.
- Make one logical step per commit.
- Keep each PR to one lesson or one site feature where you can.
- Don't commit generated output: `site/dist/`, `build/`, `bin/` or `obj/`.

## License

By contributing you agree that your contribution is licensed under the [MIT License](LICENSE).
