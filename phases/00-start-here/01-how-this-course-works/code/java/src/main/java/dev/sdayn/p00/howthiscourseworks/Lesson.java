package dev.sdayn.p00.howthiscourseworks;

import java.util.Objects;

// region lesson
public record Lesson(String title, int minutes) {
    public Lesson {
        Objects.requireNonNull(title, "title");
        if (minutes <= 0) {
            throw new IllegalArgumentException("minutes must be positive, was " + minutes);
        }
    }
}
// endregion
