package dev.sdayn.p00.environmentsetup;

import java.util.List;
import java.util.Map;

public final class Main {
    private Main() {
    }

    public static void main(String[] args) {
        SetupChecker checker = new SetupChecker(List.of(
                new Requirement("JDK", new ToolVersion(25, 0, 0)),
                new Requirement(".NET SDK", new ToolVersion(10, 0, 100)),
                new Requirement("Docker Compose", new ToolVersion(2, 20, 0)),
                new Requirement("Node.js", new ToolVersion(20, 0, 0))));

        // What each tool printed on a sample machine. Docker isn't installed, so it printed nothing.
        Map<String, String> outputs = Map.of(
                "JDK", "openjdk version \"25.0.5\" 2026-11-17",
                ".NET SDK", "9.0.300",
                "Node.js", "v24.13.0");

        List<CheckResult> results = checker.check(outputs);

        System.out.printf("%-16s%-10s%-10s%s%n", "Tool", "Found", "Needs", "Result");
        for (CheckResult result : results) {
            String found = result.found().map(ToolVersion::toString).orElse("-");
            System.out.printf("%-16s%-10s%-10s%s%n", result.tool(), found, result.needs(), result.status().label());
        }
        long ready = results.stream().filter(r -> r.status() == Status.OK).count();
        System.out.printf("%d of %d tools ready%n", ready, results.size());
    }
}
