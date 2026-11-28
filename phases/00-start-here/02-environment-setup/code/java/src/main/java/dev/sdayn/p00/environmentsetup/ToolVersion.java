package dev.sdayn.p00.environmentsetup;

import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public record ToolVersion(int major, int minor, int patch) implements Comparable<ToolVersion> {

    private static final Pattern NUMBER = Pattern.compile("(\\d+)(?:\\.(\\d+))?(?:\\.(\\d+))?");

    // region parse
    public static Optional<ToolVersion> parse(String output) {
        if (output == null) {
            return Optional.empty();
        }
        Matcher match = NUMBER.matcher(output);
        if (!match.find()) {
            return Optional.empty();
        }
        return Optional.of(new ToolVersion(part(match, 1), part(match, 2), part(match, 3)));
    }
    // endregion

    private static int part(Matcher match, int group) {
        String digits = match.group(group);
        return digits == null ? 0 : Integer.parseInt(digits);
    }

    // region compare
    @Override
    public int compareTo(ToolVersion other) {
        if (major != other.major) {
            return Integer.compare(major, other.major);
        }
        if (minor != other.minor) {
            return Integer.compare(minor, other.minor);
        }
        return Integer.compare(patch, other.patch);
    }
    // endregion

    @Override
    public String toString() {
        return major + "." + minor + "." + patch;
    }
}
