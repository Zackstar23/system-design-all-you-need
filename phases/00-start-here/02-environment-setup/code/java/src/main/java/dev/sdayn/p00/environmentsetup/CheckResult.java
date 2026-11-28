package dev.sdayn.p00.environmentsetup;

import java.util.Optional;

public record CheckResult(String tool, ToolVersion needs, Optional<ToolVersion> found, Status status) {
}
