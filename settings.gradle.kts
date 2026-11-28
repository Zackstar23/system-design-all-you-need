rootProject.name = "system-design-all-you-need"

// Every phases/<NN-phase>/<NN-lesson>/code/java folder becomes a subproject named
// p<phase-number>-<lesson-folder>, e.g. phases/06-building-blocks/06-consistent-hashing
// -> :p06-06-consistent-hashing. Lessons never need to register themselves.
val phasesDir = rootDir.resolve("phases")

phasesDir.listFiles { f -> f.isDirectory }.orEmpty().sortedBy { it.name }.forEach { phase ->
    phase.listFiles { f -> f.isDirectory }.orEmpty().sortedBy { it.name }.forEach { lesson ->
        val javaDir = lesson.resolve("code/java")
        if (javaDir.resolve("src").isDirectory) {
            val name = "p${phase.name.substringBefore('-')}-${lesson.name}"
            include(name)
            project(":$name").projectDir = javaDir
        }
    }
}
