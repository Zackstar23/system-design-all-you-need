// Naming conventions from CLAUDE.md, derived from a lesson's folder.
//   phases/06-building-blocks/06-consistent-hashing
//   -> Gradle :p06-06-consistent-hashing, package dev.sdayn.p06.consistenthashing,
//      C# P06.ConsistentHashing(.Tests), namespace Sdayn.P06.ConsistentHashing

export function lessonConventions(phaseNumber, lessonSlug) {
  const pp = String(phaseNumber).padStart(2, '0');
  const name = lessonSlug.replace(/^\d+-/, '');
  const pascal = name
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  const javaPackage = `dev.sdayn.p${pp}.${name.replaceAll('-', '')}`;
  const csharpProject = `P${pp}.${pascal}`;
  return {
    gradleProject: `p${pp}-${lessonSlug}`,
    javaPackage,
    javaPackageDir: javaPackage.replaceAll('.', '/'),
    csharpProject,
    csharpTestProject: `${csharpProject}.Tests`,
    csharpNamespace: `Sdayn.${csharpProject}`,
  };
}
