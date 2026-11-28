package dev.sdayn.p00.howthiscourseworks;

import java.util.ArrayList;
import java.util.List;

public final class StudyPlanner {
    private final int dailyMinutes;

    public StudyPlanner(int dailyMinutes) {
        if (dailyMinutes <= 0) {
            throw new IllegalArgumentException("dailyMinutes must be positive, was " + dailyMinutes);
        }
        this.dailyMinutes = dailyMinutes;
    }

    public int dailyMinutes() {
        return dailyMinutes;
    }

    // region plan
    public List<StudyDay> plan(List<Lesson> lessons) {
        List<StudyDay> days = new ArrayList<>();
        List<Lesson> today = new ArrayList<>();
        int usedToday = 0;

        for (Lesson lesson : lessons) {
            boolean overflows = usedToday + lesson.minutes() > dailyMinutes;
            if (overflows && !today.isEmpty()) {
                days.add(new StudyDay(days.size() + 1, today));
                today = new ArrayList<>();
                usedToday = 0;
            }
            today.add(lesson);
            usedToday += lesson.minutes();
        }
        if (!today.isEmpty()) {
            days.add(new StudyDay(days.size() + 1, today));
        }
        return List.copyOf(days);
    }
    // endregion
}
