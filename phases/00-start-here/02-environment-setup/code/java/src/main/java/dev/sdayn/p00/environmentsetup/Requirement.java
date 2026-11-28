package dev.sdayn.p00.environmentsetup;

import java.util.Objects;

public record Requirement(String tool, ToolVersion minimum) {
    public Requirement {
        Objects.requireNonNull(tool, "tool");
        Objects.requireNonNull(minimum, "minimum");
    }
}
