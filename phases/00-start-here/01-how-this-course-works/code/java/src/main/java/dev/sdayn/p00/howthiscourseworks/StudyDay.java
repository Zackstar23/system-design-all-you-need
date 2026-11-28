package dev.sdayn.p00.howthiscourseworks;

import java.util.List;

public record StudyDay(int number, List<Lesson> lessons) {
    public StudyDay {
        lessons = List.copyOf(lessons);
    }

    public int totalMinutes() {
        return lessons.stream().mapToInt(Lesson::minutes).sum();
    }
}
