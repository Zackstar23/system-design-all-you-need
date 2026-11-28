// Shared build for every lesson subproject. A lesson can add its own build.gradle.kts
// for extra dependencies (for example a Phase 9 service), but most need nothing.

val catalog = the<org.gradle.accessors.dm.LibrariesForLibs>()

subprojects {
    apply(plugin = "java")
    apply(plugin = "application")

    group = "dev.sdayn"

    repositories {
        mavenCentral()
    }

    extensions.configure<JavaPluginExtension> {
        toolchain.languageVersion = JavaLanguageVersion.of(25)
    }

    // :p06-06-consistent-hashing -> dev.sdayn.p06.consistenthashing.Main
    val (phase, lessonSlug) = Regex("""p(\d+)-\d+-(.+)""").matchEntire(name)!!.destructured
    val packageName = "dev.sdayn.p$phase.${lessonSlug.replace("-", "")}"

    extensions.configure<JavaApplication> {
        mainClass = "$packageName.Main"
    }

    dependencies {
        "testImplementation"(platform(catalog.junit.bom))
        "testImplementation"(catalog.junit.jupiter)
        "testImplementation"(catalog.assertj.core)
        "testRuntimeOnly"(catalog.junit.platform.launcher)
    }

    tasks.withType<JavaCompile>().configureEach {
        options.encoding = "UTF-8"
        options.compilerArgs.addAll(listOf("-Xlint:all", "-Werror"))
    }

    tasks.withType<Test>().configureEach {
        useJUnitPlatform()
        testLogging {
            events("passed", "skipped", "failed")
            exceptionFormat = org.gradle.api.tasks.testing.logging.TestExceptionFormat.FULL
        }
    }
}
