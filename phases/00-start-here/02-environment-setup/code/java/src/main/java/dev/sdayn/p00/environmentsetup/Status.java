package dev.sdayn.p00.environmentsetup;

public enum Status {
    OK("OK"),
    TOO_OLD("TOO OLD"),
    MISSING("MISSING");

    private final String label;

    Status(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
