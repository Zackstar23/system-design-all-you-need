package dev.sdayn.p00.environmentsetup;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class SetupCheckerTest {

    private static final SetupChecker DOTNET_ONLY =
            new SetupChecker(List.of(new Requirement(".NET SDK", new ToolVersion(10, 0, 100))));

    @Test
    void parsesJavaVersionOutput() {
        assertThat(ToolVersion.parse("openjdk version \"25.0.5\" 2026-11-17"))
                .contains(new ToolVersion(25, 0, 5));
    }

    @Test
    void parsesVersionWithLeadingV() {
        assertThat(ToolVersion.parse("Docker Compose version v2.40.3")).contains(new ToolVersion(2, 40, 3));
    }

    @Test
    void fillsMissingPartsWithZero() {
        assertThat(ToolVersion.parse("25")).contains(new ToolVersion(25, 0, 0));
    }

    @Test
    void returnsEmptyWhenThereIsNoNumber() {
        assertThat(ToolVersion.parse("command not found: dotnet")).isEmpty();
    }

    @Test
    void comparesNumbersNotText() {
        assertThat(new ToolVersion(10, 0, 100)).isGreaterThan(new ToolVersion(9, 0, 300));
    }

    @Test
    void exactMinimumIsOk() {
        List<CheckResult> results = DOTNET_ONLY.check(Map.of(".NET SDK", "10.0.100"));

        assertThat(results.getFirst().status()).isEqualTo(Status.OK);
    }

    @Test
    void olderVersionIsTooOld() {
        List<CheckResult> results = DOTNET_ONLY.check(Map.of(".NET SDK", "9.0.300"));

        assertThat(results.getFirst().status()).isEqualTo(Status.TOO_OLD);
    }

    @Test
    void toolWithNoOutputIsMissing() {
        List<CheckResult> results = DOTNET_ONLY.check(Map.of());

        assertThat(results.getFirst().status()).isEqualTo(Status.MISSING);
        assertThat(results.getFirst().found()).isEmpty();
    }
}
