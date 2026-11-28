---
title: Environment setup
phase: 0
lesson: 2
type: learn
track: both
flagship: false
prerequisites: [phases/00-start-here/01-how-this-course-works]
time_minutes: 20
---

# Environment setup

> Check your tools before you write code. Many "it works on my machine" bugs are really version bugs.

## Learning Objectives

- Install the four tools the course uses.
- Check each tool's version from the command line.
- Run lesson 01's tests in Java and C#.
- Compare two version numbers the right way.
- Explain why comparing versions as text gives wrong answers.

## The Problem

You clone the course and run a lesson. It fails with a long error. Often the cause is simple: a tool is missing or too old.

Here is a common case. The course needs .NET SDK 10. Your laptop still has .NET SDK 9.0.300 from an older project. The build fails with an error about the "target framework". Nothing in it says "your SDK is too old".

**A ten-second version check saves an hour of reading error messages.** This lesson shows you how to check your tools. Then you'll build a small program that does the check for you.

## The Concept

### The four tools

| Tool | Version | What it's for | Where to get it |
| --- | --- | --- | --- |
| JDK (Java Development Kit) | 25 or newer | Java lessons | Eclipse Temurin from Adoptium, or your package manager |
| .NET SDK | 10.0.100 or newer | C# lessons | The .NET download page |
| Docker, with Compose | Compose 2.20 or newer | HLD lessons that run several services | Docker Desktop, or Docker Engine on Linux |
| Node.js | 20 or newer | Building the website only | nodejs.org |

You don't need to install Gradle, the Java build tool. The repo has a small script, `./gradlew`, that downloads the right Gradle version the first time you run it.

If you only want one language, skip the other one's tool. The website still shows both versions of every lesson.

### Check what you have

Run these four commands in a terminal:

```bash
java -version
dotnet --version
docker compose version
node --version
```

Each prints a version. Yours may be higher than these:

```text
openjdk version "25.0.5" 2026-11-17
10.0.102
Docker Compose version v2.40.3
v24.13.0
```

`java -version` prints two more lines after the first one. Only the first line matters here.

If a command says "command not found", that tool is missing. Or it's installed but not on your PATH. PATH is the list of folders your terminal searches when you type a command.

### Reading a version number

A version like `10.0.102` has three numbers. Read them left to right:

| Part | In 10.0.102 | It goes up when |
| --- | --- | --- |
| Major | 10 | Big changes that can break old code |
| Minor | 0 | New features are added |
| Patch | 102 | Fixes are released |

Is `9.0.300` new enough for a minimum of `10.0.100`? Compare one part at a time:

| Step | Compare | Result |
| --- | --- | --- |
| 1 | Major: 9 vs 10 | 9 is smaller, so 9.0.300 is older. Stop here. |

Now try `10.0.102` against the same minimum:

| Step | Compare | Result |
| --- | --- | --- |
| 1 | Major: 10 vs 10 | Equal, so look at the next part |
| 2 | Minor: 0 vs 0 | Equal, so look at the next part |
| 3 | Patch: 102 vs 100 | 102 is bigger, so 10.0.102 is newer. OK. |

And the edge case: exactly `10.0.100` is equal in every part. It is the minimum, so it counts as new enough.

So the rule is: **compare major first, then minor, then patch. The first part that differs decides.**

### Numbers, not text

Text is compared one character at a time, from the left. "9.0.300" starts with 9 and "10.0.100" starts with 1. Since 9 comes after 1, the text "9.0.300" looks bigger. That's wrong, and you'll cause exactly this bug in Break It.

### The program in this lesson

A setup checker. You give it the text each tool printed. It tells you OK, TOO OLD or MISSING for each tool, in three steps:

1. Find the version number in the text.
2. Compare it with the minimum.
3. Report the result.

## Build It

### Step 1: find the version in the text

Each tool prints its version differently. The parser finds the first number in the text, like `25.0.5`. If a part is missing it uses 0, so `25` becomes `25.0.0`.

| The tool printed | Parsed as |
| --- | --- |
| `openjdk version "25.0.5" 2026-11-17` | 25.0.5 |
| `Docker Compose version v2.40.3` | 2.40.3 |
| `25` | 25.0.0 |
| `command not found: dotnet` | Nothing, so the tool is missing |

<!-- snippet: java/ToolVersion.java#parse -->
<!-- snippet: csharp/ToolVersion.cs#parse -->

When there's no number, Java returns an empty `Optional` and C# returns `null`. It's the same idea, written the usual way in each language.

### Step 2: compare two versions

This is the step table from above, in code. Each `if` is one row: if the major numbers differ, they decide. If not, the minor numbers get a turn, then the patch numbers.

<!-- snippet: java/ToolVersion.java#compare -->
<!-- snippet: csharp/ToolVersion.cs#compare -->

The result is negative when this version is older, zero when equal, and positive when newer.

### Step 3: check every tool

The checker goes through the requirements one at a time:

| Situation | Code | Result |
| --- | --- | --- |
| No version found | `found` is empty (C#: `null`) | MISSING |
| Older than the minimum | `compareTo(...)` is below 0 | TOO OLD |
| Equal or newer | Anything else | OK |

<!-- snippet: java/SetupChecker.java#check -->
<!-- snippet: csharp/SetupChecker.cs#check -->

Equal versions give 0, which isn't below 0. That's why exactly the minimum counts as OK.

## Run It

First, prove your real setup works by running lesson 01's tests:

```bash
./gradlew :p00-01-how-this-course-works:test
dotnet test phases/00-start-here/01-how-this-course-works/code/csharp/tests
```

The first Gradle run downloads Gradle and the test libraries, so it can take a minute. Later runs take a few seconds.

Now run this lesson's checker. It checks a sample machine with fixed values, so everyone sees the same output. On that machine, .NET is too old and Docker isn't installed:

```bash
./gradlew :p00-02-environment-setup:run
dotnet run --project phases/00-start-here/02-environment-setup/code/csharp/src
```

```text
Tool            Found     Needs     Result
JDK             25.0.5    25.0.0    OK
.NET SDK        9.0.300   10.0.100  TOO OLD
Docker Compose  -         2.20.0    MISSING
Node.js         24.13.0   20.0.0    OK
2 of 4 tools ready
```

Then run the tests. All 8 should pass:

```bash
./gradlew :p00-02-environment-setup:test
dotnet test phases/00-start-here/02-environment-setup/code/csharp/tests
```

## Break It

Open `ToolVersion.java` or `ToolVersion.cs` and find the compare method. Replace everything inside it with one line that compares the versions as text:

- Java: `return toString().compareTo(other.toString());`
- C#: `return string.CompareOrdinal(ToString(), other.ToString());`

Run the program again. Look at the .NET SDK line:

```text
Tool            Found     Needs     Result
JDK             25.0.5    25.0.0    OK
.NET SDK        9.0.300   10.0.100  OK
Docker Compose  -         2.20.0    MISSING
Node.js         24.13.0   20.0.0    OK
3 of 4 tools ready
```

The checker now says .NET 9.0.300 is OK. Text comparison saw "9" after "1" and stopped there. This is the worst kind of bug. The checker reports success, but the build still fails later with a confusing error.

Run the tests. Two fail: `olderVersionIsTooOld` and `comparesNumbersNotText`. They test the exact case from the first step table.

Undo your change before you move on.

## Interview Angle

Nobody asks you to install a JDK in an interview. But comparing versions comes up in design questions more often than you'd expect:

1. **Forced app updates.** "Users on app versions older than 5.2 must update." The server compares the version each phone sends.
2. **API versions.** Clients send the version they understand, and the server picks how to answer.
3. **Rolling upgrades.** Old and new servers run side by side for a while, so each must handle the other's version.

A common mistake is storing versions as text in a database. Then sorting puts "10.0" before "9.0". Store major, minor and patch as three separate numbers instead.

Practise saying this out loud:

> "I split the version into major, minor and patch numbers. I compare major first, then minor, then patch, and the first part that differs decides. A missing part counts as zero. I never compare versions as text, because 9.0 would sort after 10.0. And I test the edge: a version exactly equal to the minimum must pass."

## Exercises

1. **Easy:** Add Git to the requirements with a minimum of 2.40.0. Git prints its version like this: `git version 2.47.1`. Update the expected output in both languages.
2. **Medium:** Some versions have a suffix, like `10.0.100-rc.1`. "rc" means release candidate: a test build before the final release. Treat a version with a suffix as older than the same version without one. Add tests in both languages.
3. **Hard:** Make the checker run the real commands, like `java -version`, and check your own machine. Keep the parser and comparison unchanged, and keep the tests using fixed text.

## Key Terms

| Term | What people say | What it actually means |
| --- | --- | --- |
| JDK | "Java" | Java Development Kit: the compiler and runtime you need to build and run Java code. |
| .NET SDK | "dotnet" | The tools that build, run and test C# programs, including the `dotnet` command. |
| PATH | "Where programs live" | The list of folders your terminal searches when you type a command name. |
| Major, minor, patch | "The version" | The three numbers in a version like 10.0.102. You compare them left to right. |
| Gradle wrapper | "gradlew" | A small script in the repo that downloads and runs the exact Gradle version the project needs. |
| Docker Compose | "Compose" | A Docker tool that starts several services together, each in its own container, from one `compose.yaml` file. |

## Further Reading

- [Eclipse Temurin downloads (Adoptium)](https://adoptium.net/): free, open-source builds of the JDK
- [Download .NET](https://dotnet.microsoft.com/download): the official .NET SDK installers
- [Install Docker Compose](https://docs.docker.com/compose/install/): Docker's guide for every operating system
- [Node.js downloads](https://nodejs.org/en/download): installers and package manager instructions
- [Semantic Versioning](https://semver.org/): the major.minor.patch rules many projects follow
