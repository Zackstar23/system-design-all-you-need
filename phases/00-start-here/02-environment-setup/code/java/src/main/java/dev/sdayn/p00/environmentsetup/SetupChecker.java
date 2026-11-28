package dev.sdayn.p00.environmentsetup;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class SetupChecker {
    private final List<Requirement> requirements;

    public SetupChecker(List<Requirement> requirements) {
        this.requirements = List.copyOf(requirements);
    }

    // region check
    public List<CheckResult> check(Map<String, String> outputs) {
        List<CheckResult> results = new ArrayList<>();
        for (Requirement requirement : requirements) {
            Optional<ToolVersion> found = ToolVersion.parse(outputs.get(requirement.tool()));
            Status status;
            if (found.isEmpty()) {
                status = Status.MISSING;
            } else if (found.get().compareTo(requirement.minimum()) < 0) {
                status = Status.TOO_OLD;
            } else {
                status = Status.OK;
            }
            results.add(new CheckResult(requirement.tool(), requirement.minimum(), found, status));
        }
        return List.copyOf(results);
    }
    // endregion
}
