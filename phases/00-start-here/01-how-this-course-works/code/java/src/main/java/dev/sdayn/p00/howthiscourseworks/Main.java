package dev.sdayn.p00.howthiscourseworks;

import java.util.List;
import java.util.stream.Collectors;

public final class Main {
    private Main() {
    }

    public static void main(String[] args) {
        List<Lesson> phaseZero = List.of(
                new Lesson("How this course works", 15),
                new Lesson("Environment setup", 20),
                new Lesson("UML class and sequence diagrams in 15 minutes", 15));

        StudyPlanner planner = new StudyPlanner(35);
        List<StudyDay> days = planner.plan(phaseZero);

        System.out.printf("Study plan: %d lessons, %d minutes a day%n", phaseZero.size(), planner.dailyMinutes());
        for (StudyDay day : days) {
            String titles = day.lessons().stream().map(Lesson::title).collect(Collectors.joining(", "));
            System.out.printf("Day %d (%d min): %s%n", day.number(), day.totalMinutes(), titles);
        }
        int totalMinutes = days.stream().mapToInt(StudyDay::totalMinutes).sum();
        System.out.printf("Total: %d days, %d minutes%n", days.size(), totalMinutes);
    }
}
