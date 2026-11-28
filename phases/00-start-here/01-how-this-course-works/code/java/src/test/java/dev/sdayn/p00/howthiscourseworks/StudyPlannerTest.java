package dev.sdayn.p00.howthiscourseworks;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;

class StudyPlannerTest {

    private static List<String> titles(StudyDay day) {
        return day.lessons().stream().map(Lesson::title).toList();
    }

    @Test
    void emptyListGivesNoDays() {
        assertThat(new StudyPlanner(30).plan(List.of())).isEmpty();
    }

    @Test
    void lessonsThatFitExactlyShareOneDay() {
        List<StudyDay> days = new StudyPlanner(35).plan(List.of(new Lesson("A", 15), new Lesson("B", 20)));

        assertThat(days).hasSize(1);
        assertThat(days.getFirst().totalMinutes()).isEqualTo(35);
    }

    @Test
    void lessonThatOverflowsStartsNextDay() {
        List<StudyDay> days = new StudyPlanner(30).plan(List.of(new Lesson("A", 20), new Lesson("B", 20)));

        assertThat(days).hasSize(2);
        assertThat(titles(days.get(0))).containsExactly("A");
        assertThat(titles(days.get(1))).containsExactly("B");
        assertThat(days.get(1).number()).isEqualTo(2);
    }

    @Test
    void lessonLongerThanBudgetGetsItsOwnDay() {
        List<StudyDay> days = new StudyPlanner(30)
                .plan(List.of(new Lesson("A", 10), new Lesson("Long", 45), new Lesson("B", 10)));

        assertThat(days).extracting(StudyDay::totalMinutes).containsExactly(10, 45, 10);
    }

    @Test
    void keepsRoadmapOrderInsteadOfPacking() {
        List<StudyDay> days = new StudyPlanner(30)
                .plan(List.of(new Lesson("A", 20), new Lesson("B", 20), new Lesson("C", 10)));

        assertThat(titles(days.get(0))).containsExactly("A");
        assertThat(titles(days.get(1))).containsExactly("B", "C");
    }

    @Test
    void rejectsNonPositiveDailyBudget() {
        assertThatThrownBy(() -> new StudyPlanner(0)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rejectsNonPositiveLessonMinutes() {
        assertThatThrownBy(() -> new Lesson("A", -5)).isInstanceOf(IllegalArgumentException.class);
    }
}
